package com.fobank.backend.domain.usercard.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardissuer.repository.CardIssuerRepository;
import com.fobank.backend.domain.useraccount.dto.AvailableUserAccountResponseDTO;
import com.fobank.backend.domain.usercard.dto.*;
import com.fobank.backend.domain.usercard.entity.UserCard;
import com.fobank.backend.domain.usercard.repository.CardRepository;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import com.fobank.backend.domain.cardproduct.repository.CardProductRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import com.fobank.backend.domain.useraccount.repository.UserAccountRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class CardService {

    private final CardProductRepository cardProductRepository;
    private final UserAccountRepository userAccountRepository;
    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final CardIssuerRepository cardIssuerRepository;

    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    private static final String  INQUIRE_CARD_LIST = "/edu/creditCard/inquireSignUpCreditCardList";
    private static final String CREATE_CARD_PATH = "/edu/creditCard/createCreditCard";

    public List<AvailableUserCardResponseDTO> getAvailableCards(Long userId){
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

        return recList.stream()
                .filter(rec -> !existingCardNos.contains((String) rec.get("cardNo")))
                .map(rec -> AvailableUserCardResponseDTO.builder()
                        .cardNo((String) rec.get("cardNo"))
                        .cvc((String) rec.get("cvc"))
                        .cardUniqueNo((String) rec.get("cardUniqueNo"))
                        .cardIssuerCode((String) rec.get("cardIssuerCode"))
                        .cardIssuerName((String) rec.get("cardIssuerName"))
                        .cardName((String) rec.get("cardName"))
                        .baselinePerformance((String) rec.get("baselinePerformance"))
                        .maxBenefitLimit((String) rec.get("maxBenefitLimit"))
                        .cardDescription((String) rec.get("cardDescription"))
                        .cardExpiryDate((String) rec.get("cardExpiryDate"))
                        .withdrawalAccountNo((String) rec.get("withdrawalAccountNo"))
                        .withdrawalDate((String) rec.get("withdrawalDate"))
                        .build())
                .toList();
    }

    @Transactional
    public CardRegisterResponseDTO registerMyCards(Long userId, CardRegisterRequestDTO request){



        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        String userKey = user.getUserKey();



        //SSAFY API
        List<Map<String, Object>> ssafyCards = callSsafyCreateCardApi(userKey, request);

        boolean hasPrimary = request.getPrimaryCardNo() != null && !request.getPrimaryCardNo().isBlank();
        List<CardRegisterResponseDTO.card> resp = new ArrayList<>(ssafyCards.size());

        for(Map<String, Object> rec  : ssafyCards){


            String recCardNo = String.valueOf(rec.get("cardNo"));
            String recCvc = String.valueOf(rec.get("cvc"));
            String recCardUniqueNo  = String.valueOf(rec.get("cardUniqueNo"));
            String recAccNo         = String.valueOf(rec.get("withdrawalAccountNo"));

            // 요청 원본
            String reqWthdDate      = String.valueOf(rec.get("_reqWthdDate"));
            String reqCardNick      = String.valueOf(rec.get("_reqCardNick"));

            CardProduct cardPrd = cardProductRepository.findByCardUniqueNo(recCardUniqueNo)
                    .orElseThrow(() -> new CustomException(ErrorCode.CARD_PRODUCT_NOT_FOUND));

            UserAccount acct = userAccountRepository.findByAcctNo(recAccNo)
                    .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

            UserCard card = UserCard.builder()
                    .user(user)
                    .acct(acct)
                    .cardPrd(cardPrd)
                    .cardNo(recCardNo)
                    .wthdDate(reqWthdDate)
                    .cardNick(reqCardNick)
                    .cvc(recCvc)
                    .build();

            cardRepository.save(card);

            boolean primary = hasPrimary && recCardNo.equals(request.getPrimaryCardNo());

            if (primary) {
                user.setPrimaryCardId(card.getId());
                userRepository.save(user);
            }

            resp.add(CardRegisterResponseDTO.card.builder()
                    .cardNo(recCardNo)
                    .accountId(acct.getId())
                    .cardPrdId(cardPrd.getId())
                    .wthdDate(reqWthdDate)
                    .cardNick(reqCardNick)
                    .primary(primary)
                    .cardCreatedAt(Instant.now())
                    .build());

        }



        return CardRegisterResponseDTO.builder()
                .primaryCardNo(request.getPrimaryCardNo())
                .cardList(resp)
                .build();
    }


    private List<Map<String, Object>> callSsafyCreateCardApi(String userKey, CardRegisterRequestDTO request) {
        List<Map<String, Object>> result = new ArrayList<>();

        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createCreditCard",
                ssafyOpenApiConfig,
                userKey
        );

        List<CardRegisterRequestDTO.Item> cardlist = request.getCardList();

        for(CardRegisterRequestDTO.Item item : cardlist){

            UserCard userCard = cardRepository.findByCardNo(item.getCardNo())
                    .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));


            CardProduct cardProduct = userCard.getCardPrd();
            String CardUniqueNo = cardProduct.getCardUniqueNo();


            Map<String, Object> apiRequest = new HashMap<>();
            apiRequest.put("Header", header);
            apiRequest.put("cardUniqueNo", CardUniqueNo);
            apiRequest.put("withdrawalAccountNo", item.getAccNo());
            apiRequest.put("withdrawalDate", item.getWthdDate());

            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(CREATE_CARD_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");


            if(!rec.isEmpty()){
                rec.put("_reqWthdDate", item.getWthdDate());
                rec.put("_reqCardNick", item.getCardNick());
                rec.put("_reqAccNo",    item.getAccNo());
                result.add(rec);
            }
        }

        if(result.isEmpty()){
            throw new IllegalStateException("SSAFY API 에서 카드 생성 결과를 찾을 수 없습니다.");
        }
        return result;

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

//        // 1. CardProduct 조회
//        CardProduct cardProduct = cardProductRepository.findByCardUniqueNo(request.getCardUniqueNo())
//                .orElseThrow(() -> new CustomException(ErrorCode.CARD_PRODUCT_NOT_FOUND));
//
//        // 2. UserAccount 조회
//        UserAccount acct = userAccountRepository.findByAcctNo(request.getWthdAcctNo())
//                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));
//
//        // 3. UserCard 엔티티 생성 및 저장
//        UserCard userCard = UserCard.builder()
//                .user(user)
//                .acct(acct)
//                .cardPrd(cardProduct)
//                .cardNo((String) rec.get("cardNo"))
//                .wthdDate((String) rec.get("withdrawalDate"))
//                .cardNick(request.getCardNick())
//                .cvc((String) rec.get("cvc"))
//                .build();
//
//        cardRepository.save(userCard);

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

}



