package com.fobank.backend.domain.usercard.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.cardissuer.dto.CardIssuerSimpleDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardissuer.repository.CardIssuerRepository;
import com.fobank.backend.domain.cardproduct.dto.CardBenefitDTO;
import com.fobank.backend.domain.cardproduct.entity.Benefit;
import com.fobank.backend.domain.cardproduct.repository.BenefitRepository;
import com.fobank.backend.domain.category.entity.Category;
import com.fobank.backend.domain.category.repository.CategoryRepository;
import com.fobank.backend.domain.merchant.entity.Merchant;
import com.fobank.backend.domain.merchant.repository.MerchantRepository;
import com.fobank.backend.domain.useraccount.dto.AvailableUserAccountResponseDTO;
import com.fobank.backend.domain.usercard.dto.*;
import com.fobank.backend.domain.usercard.entity.CardTransaction;
import com.fobank.backend.domain.usercard.entity.UserCard;
import com.fobank.backend.domain.usercard.repository.CardRepository;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import com.fobank.backend.domain.cardproduct.repository.CardProductRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import com.fobank.backend.domain.useraccount.repository.UserAccountRepository;
import com.fobank.backend.domain.usercard.repository.CardTransactionRepository;
import com.fobank.backend.domain.usercard.repository.UserCardSpecs;
import jakarta.persistence.LockTimeoutException;
import jakarta.persistence.PessimisticLockException;
import org.springframework.dao.CannotAcquireLockException;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CardService {

    private final CardProductRepository cardProductRepository;
    private final UserAccountRepository userAccountRepository;
    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final CardIssuerRepository cardIssuerRepository;
    private final BenefitRepository benefitRepository;
    private final CategoryRepository categoryRepository;
    private final CardTransactionRepository cardTransactionRepository;

    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    private static final String INQUIRE_CARD_LIST = "/edu/creditCard/inquireSignUpCreditCardList";
    private static final String CREATE_CARD_PATH = "/edu/creditCard/createCreditCard";
    private static final String CREATE_CARD_TRANSACTION = "/edu/creditCard/createCreditCardTransaction";
    private final MerchantRepository merchantRepository;

    private LocalDateTime[] resolveRange(String startDate, String endDate) {
        LocalDateTime startDT = null, endDT = null;
        DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyyMMdd");

        if (startDate != null && !startDate.isBlank()) {
            LocalDate s = LocalDate.parse(startDate.trim(), f);
            startDT = s.atStartOfDay();
        }
        if (endDate != null && !endDate.isBlank()) {
            LocalDate e = LocalDate.parse(endDate.trim(), f);
            endDT = e.atTime(LocalTime.MAX);
        }

        if (startDT == null && endDT == null) return null;

        if (startDT == null) startDT = LocalDate.of(1970, 1, 1).atStartOfDay();
        if (endDT == null)   endDT   = LocalDate.now().atTime(LocalTime.MAX);

        return new LocalDateTime[]{ startDT, endDT };
    }

//    public List<AvailableUserCardResponseDTO> getAvailableCards(Long userId){
//        User user = userRepository.findById(userId)
//                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
//        String userKey = user.getUserKey();
//
//        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
//                "inquireSignUpCreditCardList",
//                ssafyOpenApiConfig,
//                userKey
//        );
//
//        Map<String, Object> apiRequest = new HashMap<>();
//        apiRequest.put("Header", header);
//
//        Map<String, Object> apiResponse = ssafyWebClient.post()
//                .uri(INQUIRE_CARD_LIST)
//                .bodyValue(apiRequest)
//                .retrieve()
//                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
//                .block();
//
//        List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");
//
//        if (recList == null || recList.isEmpty()) {
//            throw new IllegalStateException("SSAFY API 에서 내 카드 목록 조회가 실패하였습니다.");
//        }
//
//        List<String> existingCardNos = cardRepository.findCardNosByUserId(userId);
//
//        return recList.stream()
//                .filter(rec -> !existingCardNos.contains((String) rec.get("cardNo")))
//                .map(rec -> AvailableUserCardResponseDTO.builder()
//                        .cardNo((String) rec.get("cardNo"))
//                        .cvc((String) rec.get("cvc"))
//                        .cardUniqueNo((String) rec.get("cardUniqueNo"))
//                        .cardIssuerCode((String) rec.get("cardIssuerCode"))
//                        .cardIssuerName((String) rec.get("cardIssuerName"))
//                        .cardName((String) rec.get("cardName"))
//                        .baselinePerformance((String) rec.get("baselinePerformance"))
//                        .maxBenefitLimit((String) rec.get("maxBenefitLimit"))
//                        .cardDescription((String) rec.get("cardDescription"))
//                        .cardExpiryDate((String) rec.get("cardExpiryDate"))
//                        .withdrawalAccountNo((String) rec.get("withdrawalAccountNo"))
//                        .withdrawalDate((String) rec.get("withdrawalDate"))
//                        .cardPrdImgUrl("")
//                        .build())
//                .toList();
//    }

    //    public List<AvailableUserCardResponseDTO> getAvailableCards(Long userId){
//        User user = userRepository.findById(userId)
//                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
//        String userKey = user.getUserKey();
//
//        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
//                "inquireSignUpCreditCardList",
//                ssafyOpenApiConfig,
//                userKey
//        );
//
//        Map<String, Object> apiRequest = new HashMap<>();
//        apiRequest.put("Header", header);
//
//        Map<String, Object> apiResponse = ssafyWebClient.post()
//                .uri(INQUIRE_CARD_LIST)
//                .bodyValue(apiRequest)
//                .retrieve()
//                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
//                .block();
//
//        List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");
//
//        if (recList == null || recList.isEmpty()) {
//            throw new IllegalStateException("SSAFY API 에서 내 카드 목록 조회가 실패하였습니다.");
//        }


    public List<AvailableUserCardResponseDTO> getAvailableCards(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        String userKey = user.getUserKey();

        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireSignUpCreditCardList",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);

        Map<String, Object> apiResponse = ssafyWebClient.post()
                .uri(INQUIRE_CARD_LIST)
                .bodyValue(apiRequest)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();

        List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");
        if (recList == null || recList.isEmpty()) {
            throw new IllegalStateException("SSAFY API 에서 내 카드 목록 조회가 실패하였습니다.");
        }

        List<String> existingCardNos = cardRepository.findCardNosByUserId(userId);

        List<Map<String, Object>> filteredRecs = new ArrayList<>();
        Set<String> uniqueNos = new HashSet<>();
        for (Map<String, Object> rec : recList) {
            String cardNo = (String) rec.get("cardNo");
            if (cardNo == null || existingCardNos.contains(cardNo)) {
                continue;
            }
            filteredRecs.add(rec);

            String cardUniqueNo = (String) rec.get("cardUniqueNo");
            if (cardUniqueNo != null && !cardUniqueNo.isBlank()) {
                uniqueNos.add(cardUniqueNo);
            }
        }

        if (filteredRecs.isEmpty()) {
            return List.of();
        }

        Map<String, String> imgByUniqueNo = cardProductRepository
                .findByCardUniqueNoIn(uniqueNos)
                .stream()
                .collect(Collectors.toMap(
                        CardProductRepository.CardProductImageView::getCardUniqueNo,
                        v -> Optional.ofNullable(v.getCardPrdImgUrl()).orElse("")
                ));

        return filteredRecs.stream()
                .map(rec -> {
                    String cardUniqueNo = (String) rec.get("cardUniqueNo");
                    String imgUrl = imgByUniqueNo.getOrDefault(cardUniqueNo, "");
                    return AvailableUserCardResponseDTO.builder()
                            .cardNo((String) rec.get("cardNo"))
                            .cvc((String) rec.get("cvc"))
                            .cardUniqueNo(cardUniqueNo)
                            .cardIssuerCode((String) rec.get("cardIssuerCode"))
                            .cardIssuerName((String) rec.get("cardIssuerName"))
                            .cardName((String) rec.get("cardName"))
                            .baselinePerformance((String) rec.get("baselinePerformance"))
                            .maxBenefitLimit((String) rec.get("maxBenefitLimit"))
                            .cardDescription((String) rec.get("cardDescription"))
                            .cardExpiryDate((String) rec.get("cardExpiryDate"))
                            .withdrawalAccountNo((String) rec.get("withdrawalAccountNo"))
                            .withdrawalDate((String) rec.get("withdrawalDate"))
                            .cardPrdImgUrl(imgUrl)
                            .build();
                })
                .toList();
    }


    @Transactional
    public CardRegisterResponseDTO registerMyCards(Long userId, CardRegisterRequestDTO request){

        // 1) 사용자 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2) SSAFY에서 조회한 '내가 신청/보유 가능한 카드' 목록
        List<AvailableUserCardResponseDTO> availableCards = getAvailableCards(userId);

        // 3) 요청한 카드 목록을 빠르게 찾기 위해 Map으로 구성: cardNo -> cardNick
        Map<String, String> reqCardNoToNick = request.getCardList().stream()
                .collect(Collectors.toMap(CardRegisterRequestDTO.Item::getCardNo, CardRegisterRequestDTO.Item::getCardNick));

        // 4) availableCards 중, 요청한 cardNo만 필터
        List<AvailableUserCardResponseDTO> toRegister = availableCards.stream()
                .filter(ac -> reqCardNoToNick.containsKey(ac.getCardNo()))
                .toList();

        if (toRegister.isEmpty()) {
            // 요청한 카드번호들이 SSAFY 조회결과와 매칭되지 않으면 예외
            throw new CustomException(ErrorCode.CARD_NOT_FOUND);
        }

        // 5) UserCard 엔티티로 매핑
        List<UserCard> entities = new ArrayList<>();
        for (AvailableUserCardResponseDTO ac : toRegister) {

            // 5-1) 카드 상품 (CardProduct) 조회: cardUniqueNo로 매핑한다고 가정
            CardProduct cardProduct = cardProductRepository.findByCardUniqueNo(ac.getCardUniqueNo())
                    .orElseThrow(() -> new CustomException(ErrorCode.CARD_PRODUCT_NOT_FOUND));


            UserAccount acct = userAccountRepository.findByAcctNo(ac.getWithdrawalAccountNo())
                    .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

            // 5-2) 요청에서 받은 cardNick 적용 (없는 경우 카드명 사용)
            String cardNick = Optional.ofNullable(reqCardNoToNick.get(ac.getCardNo()))
                    .filter(s -> !s.isBlank())
                    .orElse(ac.getCardName());


            // 5-4) 엔티티 생성
            UserCard userCard = UserCard.builder()
                    .cardPrd(cardProduct)
                    .acct(acct)
                    .user(user)
                    .cardNo(ac.getCardNo())
                    .wthdDate(ac.getWithdrawalDate())
                    .cardNick(cardNick)
                    .cvc(ac.getCvc())
                    .build();

            entities.add(userCard);
        }

        // 6) 저장 (일괄)
        List<UserCard> saved = cardRepository.saveAll(entities);

        // 6-1) 주카드 지정 (primaryCardNo가 왔다면)
        String primaryCardNo = request.getPrimaryCardNo();
        if (primaryCardNo != null && !primaryCardNo.isBlank()) {
            //방금 저장한 것들에서 찾기
            Optional<UserCard> primaryFromSaved = saved.stream()
                    .filter(uc -> primaryCardNo.equals(uc.getCardNo()))
                    .findFirst();

            Long primaryCardId = null;

            if (primaryFromSaved.isPresent()) {
                primaryCardId = primaryFromSaved.get().getId();
            } else {
                // DB에 있던 카드일 수도 있으니 DB에서 재확인
                primaryCardId = cardRepository.findByUser_UserIdAndCardNo(userId, primaryCardNo)
                        .map(UserCard::getId)
                        .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND)); // 주카드로 지정하고자 한 카드가 없음
            }

            user.setPrimaryCardId(primaryCardId);
            userRepository.save(user);
        }

        // 7) 응답 DTO 구성 (예시)
        List<CardRegisterResponseDTO.card> resp = saved.stream()
                .map(uc -> CardRegisterResponseDTO.card.builder()
                        .cardNo(uc.getCardNo())
                        .cardNick(uc.getCardNick())
                        .cardPrdId(uc.getCardPrd().getId())
                        .accountId(uc.getAcct().getId())
                        .wthdDate(uc.getWthdDate())
                        .build())
                .toList();

        return CardRegisterResponseDTO.builder()
                .primaryCardNo(request.getPrimaryCardNo())
                .cardList(resp)
                .build();
    }


    @Transactional
    public CardCreateResponseDTO createMyCards(Long userId, CardCreateRequestDTO request){
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        String userKey = user.getUserKey();

        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createCreditCard",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("cardUniqueNo", request.getCardUniqueNo());
        apiRequest.put("withdrawalAccountNo", request.getWthdAcctNo());
        apiRequest.put("withdrawalDate", request.getWthdDate());

        Map<String, Object> apiResponse = ssafyWebClient.post()
                .uri(CREATE_CARD_PATH)
                .bodyValue(apiRequest)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();

        Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

        if (rec == null || rec.isEmpty()) {
            throw new IllegalStateException("SSAFY API 에서 카드 생성이 실패하였습니다.");
        }

        CardIssuer cardIssuer = cardIssuerRepository.findByCardIssuerCode((String) rec.get("cardIssuerCode"))
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_ISSUER_NOT_FOUND));

        return CardCreateResponseDTO.builder()
                .cardNo((String) rec.get("cardNo"))
                .cvc((String) rec.get("cvc"))
                .cardUniqueNo((String) rec.get("cardUniqueNo"))
                .cardIssuerCode((String) rec.get("cardIssuerCode"))
//                .cardIssuerName((String) rec.get("cardIssuerName"))
                .cardIssuerName(cardIssuer.getCardIssuerNmEn())
                .cardName((String) rec.get("cardName"))
                .baselinePerformance((String) rec.get("baselinePerformance"))
                .maxBenefitLimit((String) rec.get("maxBenefitLimit"))
                .cardDescription((String) rec.get("cardDescription"))
                .cardExpiryDate((String) rec.get("cardExpiryDate"))
                .withdrawalAccountNo((String) rec.get("withdrawalAccountNo"))
                .withdrawalDate((String) rec.get("withdrawalDate"))
                .build();
    }


    // 내 카드 목록 조회 (전체)
    @Transactional(readOnly = true)
    public UserCardListResponseDTO sarchAll(Long userId, UserCardSearchCriteria criteria) {
        List<UserCard> list = cardRepository.findAll(
                UserCardSpecs.filterBy(userId, criteria)
        );

        List<UserCardListResponseDTO.Item> dtoList = list.stream()
                .map(this::toListItem)
                .collect(Collectors.toList());

        return UserCardListResponseDTO.builder()
                .page(0)
                .size(dtoList.size())
                .total((long) dtoList.size())
                .cardList(dtoList)
                .build();
    }

    // 내 카드 목록 조회 (페이징)
    @Transactional(readOnly = true)
    public UserCardListResponseDTO searchPaged(Long userId, UserCardSearchCriteria criteria, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<UserCard> result = cardRepository.findAll(
                UserCardSpecs.filterBy(userId, criteria),
                pageable
        );

        List<UserCardListResponseDTO.Item> dtoList = result
                .map(this::toListItem)
                .getContent();

        return UserCardListResponseDTO.builder()
                .page(page)
                .size(size)
                .total(result.getTotalElements())
                .cardList(dtoList)
                .build();
    }

    // 공통 매핑 메서드
    private UserCardListResponseDTO.Item toListItem(UserCard uc) {
        return UserCardListResponseDTO.Item.builder()
                .cardNo(uc.getCardNo())
                .acctNo(uc.getAcct() != null ? uc.getAcct().getAcctNo() : null)             // UserAccount.acctNo 가정
                .wthdDate(uc.getWthdDate())                                                 // 엔티티는 String, 명세는 DATETIME → 필요 시 포맷 변환
                .cardNick(uc.getCardNick())
                .cvc(uc.getCvc())
                .cardPrdImgUrl(uc.getCardPrd() != null ? uc.getCardPrd().getCardPrdImgUrl() : null) // CardProduct.cardPrdImgUrl 가정
                .build();
    }

    @Transactional(readOnly = true)
    public CardDetailResponseDTO getCardDetail(Long userId, String cardNo) {
        UserCard uc = cardRepository.findByUserIdAndCardNoWithProductAndIssuer(userId, cardNo)
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));

        UserAccount acct = uc.getAcct();
        CardProduct cp = uc.getCardPrd();
        CardIssuer issuer = (cp != null) ? cp.getCardIssuer() : null;

        List<Benefit> benefits = (cp == null) ? List.of()
                : benefitRepository.findByCardPrdId(cp.getId());

        return CardDetailResponseDTO.builder()
                .cardNo(uc.getCardNo())
                .accNo(acct != null ? acct.getAcctNo() : null)
                .wthdDate(uc.getWthdDate())
                .cardNick(uc.getCardNick())
                .cvc(uc.getCvc())
                .cardPrdImgUrl(cp != null ? cp.getCardPrdImgUrl() : null)
                .cardIssuer(issuer == null ? null : CardIssuerSimpleDTO.builder()
                        .cardIssuerNmEn(issuer.getCardIssuerNmEn())
                        .cardIssuerLogoUrl(issuer.getCardIssuerLogoUrl())
                        .build())
                .benefit(benefits.stream().map(b -> CardBenefitDTO.builder()
                        .benefitCtgId(String.valueOf(b.getCtg().getId()))
                        .benefitCtgNmEn(b.getCtg().getCtgNmEn())
                        .dscntRate(b.getDscntRate().toPlainString())
                        .build()
                ).toList())
                .build();
    }
/*

User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        String userKey = user.getUserKey();

        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createCreditCard",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("cardUniqueNo", request.getCardUniqueNo());
        apiRequest.put("withdrawalAccountNo", request.getWthdAcctNo());
        apiRequest.put("withdrawalDate", request.getWthdDate());

        Map<String, Object> apiResponse = ssafyWebClient.post()
                .uri(CREATE_CARD_PATH)
                .bodyValue(apiRequest)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();

        Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

        if (rec == null || rec.isEmpty()) {
            throw new IllegalStateException("SSAFY API 에서 카드 생성이 실패하였습니다.");
        }

        CardIssuer cardIssuer = cardIssuerRepository.findByCardIssuerCode((String) rec.get("cardIssuerCode"))
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_ISSUER_NOT_FOUND));

        return CardCreateResponseDTO.builder()
                .cardNo((String) rec.get("cardNo"))
                .cvc((String) rec.get("cvc"))
                .cardUniqueNo((String) rec.get("cardUniqueNo"))
                .cardIssuerCode((String) rec.get("cardIssuerCode"))
//                .cardIssuerName((String) rec.get("cardIssuerName"))
                .cardIssuerName(cardIssuer.getCardIssuerNmEn())
                .cardName((String) rec.get("cardName"))
                .baselinePerformance((String) rec.get("baselinePerformance"))
                .maxBenefitLimit((String) rec.get("maxBenefitLimit"))
                .cardDescription((String) rec.get("cardDescription"))
                .cardExpiryDate((String) rec.get("cardExpiryDate"))
                .withdrawalAccountNo((String) rec.get("withdrawalAccountNo"))
                .withdrawalDate((String) rec.get("withdrawalDate"))
                .build();
 */

    @Transactional
    public CardPaymentResponseDTO createPayments(Long userId,CardPaymentRequestDTO request){

        //결제 대상 카드에 비관적 락 설정
        UserCard userCard;
        try {
            userCard = cardRepository.findByUser_UserIdAndCardNoForUpdate(userId, request.getCardNo())
                    .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));
        } catch (LockTimeoutException | PessimisticLockException | CannotAcquireLockException e) {
            // 락 타임아웃 / 획득 실패
            throw new CustomException(ErrorCode.PAYMENT_CONCURRENTLY_IN_PROGRESS);
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        String userKey = user.getUserKey();

        Merchant merchant = merchantRepository.findByMchtUniqueNo(Long.valueOf(request.getMchtUniqueNo()))
                .orElseThrow(() -> new CustomException(ErrorCode.MERCHANT_NOT_FOUND));

        try{
            SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                    "createCreditCardTransaction",
                    ssafyOpenApiConfig,
                    userKey
            );

            Map<String, Object> apiRequest = new HashMap<>();
            apiRequest.put("Header", header);
            apiRequest.put("cardNo", request.getCardNo());
            apiRequest.put("cvc", request.getCvc());
            apiRequest.put("merchantId", merchant.getMchtUniqueNo());
            apiRequest.put("paymentBalance", request.getCardTxntBalance());


            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(CREATE_CARD_TRANSACTION)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            if (rec == null || rec.isEmpty()) {
                throw new IllegalStateException("SSAFY API 에서 카드 생성이 실패하였습니다.");
            }


            Map<String, Object> recHeader = (Map<String, Object>) rec.get("Header");

            String transactionUniqueNo = String.valueOf(rec.get("transactionUniqueNo"));
            String categoryCode = String.valueOf(rec.get("categoryId"));
            String categoryName = String.valueOf(rec.get("categoryName"));
            String merchantId = String.valueOf(rec.get("merchantId"));
            String merchantName = String.valueOf(rec.get("merchantName"));
            String transactionDate = String.valueOf(rec.get("transactionDate"));
            String paymentBalance = String.valueOf(rec.get("paymentBalance"));

            Category category = categoryRepository.findByCtgCode(categoryCode)
                    .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

            CardTransaction cardTransaction = CardTransaction.builder()
                    .merchant(merchant)
                    .card(userCard)
                    .category(category)
                    .cardTxntUniqueNo(Long.parseLong(transactionUniqueNo))
                    .cardTxntBalance(Long.parseLong(paymentBalance))
                    .cardTxntStatus(true)
                    .cardBillStatementsStatus(false)
                    .cardTxntCreatedAt(LocalDateTime.now())
                    .build();

            CardTransaction saved = cardTransactionRepository.save(cardTransaction);

            // 9) 응답 DTO 구성
            return CardPaymentResponseDTO.builder()
                    .cardNo(userCard.getCardNo())
                    .mchtNm(merchantName)
                    .cardTxntBalance(String.valueOf(saved.getCardTxntBalance()))
                    .cardTxntCreatedAt(saved.getCardTxntCreatedAt().toString())
                    .build();
        }catch (WebClientResponseException e) {

            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }


    }

    private CardTransactionListResponseDTO.CardTransactionSimpleDTO toSimpleDTO(CardTransaction tx) {
        return CardTransactionListResponseDTO.CardTransactionSimpleDTO.builder()
                .cardTxntUniqueNo(String.valueOf(tx.getCardTxntUniqueNo()))
                .cardTxntBalance(String.valueOf(tx.getCardTxntBalance()))
                .cardTxntCreatedAt(tx.getCardTxntCreatedAt())
                .ctgNmEn(tx.getCategory() != null ? tx.getCategory().getCtgNmEn() : null)
                .mchtNm(tx.getMerchant() != null ? tx.getMerchant().getMchtNm() : null)
                .build();
    }

    @Transactional(readOnly = true)
    public CardTransactionListResponseDTO getCardTransactionsAll(Long userId, String cardNo,
                                                                 String startDate, String endDate) {
        UserCard card = cardRepository.findByUser_UserIdAndCardNo(userId, cardNo)
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));

        Pageable pageable = Pageable.unpaged();
        LocalDateTime[] range = resolveRange(startDate, endDate);

        Page<CardTransaction> pageResult = (range == null)
                ? cardTransactionRepository.findByCard_IdOrderByCardTxntCreatedAtDesc(card.getId(), pageable)
                : cardTransactionRepository.findByCard_IdAndCardTxntCreatedAtBetweenOrderByCardTxntCreatedAtDesc(
                card.getId(), range[0], range[1], pageable);

        var content = pageResult.getContent();
        long sum = content.stream().mapToLong(CardTransaction::getCardTxntBalance).sum();

        var list = content.stream().map(this::toSimpleDTO).toList();

        return CardTransactionListResponseDTO.builder()
                .page(0)
                .size(list.size())
                .total(pageResult.getTotalElements())
                .startDate(startDate)
                .endDate(endDate)
                .totalCardTxntBalance(String.valueOf(sum))
                .cardTxntList(list)
                .build();
    }

    @Transactional(readOnly = true)
    public CardTransactionListResponseDTO getCardTransactionsPaged(Long userId, String cardNo,
                                                                   int page, int size,
                                                                   String startDate, String endDate) {
        UserCard card = cardRepository.findByUser_UserIdAndCardNo(userId, cardNo)
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));

        Pageable pageable = PageRequest.of(page, size);
        LocalDateTime[] range = resolveRange(startDate, endDate);

        Page<CardTransaction> pageResult = (range == null)
                ? cardTransactionRepository.findByCard_IdOrderByCardTxntCreatedAtDesc(card.getId(), pageable)
                : cardTransactionRepository.findByCard_IdAndCardTxntCreatedAtBetweenOrderByCardTxntCreatedAtDesc(
                card.getId(), range[0], range[1], pageable);

        var content = pageResult.getContent();
        long sum = content.stream().mapToLong(CardTransaction::getCardTxntBalance).sum();

        var list = content.stream().map(this::toSimpleDTO).toList();

        return CardTransactionListResponseDTO.builder()
                .page(page)
                .size(size)
                .total(pageResult.getTotalElements())
                .startDate(startDate)
                .endDate(endDate)
                .totalCardTxntBalance(String.valueOf(sum))
                .cardTxntList(list)
                .build();
    }

    @Transactional(readOnly = true)
    public CardTransactionDetailResponseDTO getCardTransactionDetail(
            Long userId,
            String cardNo,
            String transactionUniqueNo
    ) {
        Long txNo = Long.parseLong(transactionUniqueNo);

        CardTransaction tx = cardTransactionRepository
                .findByCard_User_UserIdAndCard_CardNoAndCardTxntUniqueNo(userId, cardNo, txNo)
                .orElseThrow(() -> new CustomException(ErrorCode.CARD_TXNT_NOT_FOUND));

        return CardTransactionDetailResponseDTO.builder()
                .cardTxntUniqueNo(String.valueOf(tx.getCardTxntUniqueNo()))
                .cardTxntBalance(String.valueOf(tx.getCardTxntBalance()))
                .cardTxntStatus(tx.getCardTxntStatus())
                .cardBillStatementsStatus(tx.getCardBillStatementsStatus())
                .cardTxntCreatedAt(tx.getCardTxntCreatedAt())
                .ctgNmEn(tx.getCategory() != null ? tx.getCategory().getCtgNmEn() : null)
                .mchtNm(tx.getMerchant() != null ? tx.getMerchant().getMchtNm() : null)
                .build();
    }


}



