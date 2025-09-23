package com.fobank.backend.domain.cardproduct.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.cardproduct.dto.*;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardproduct.entity.Benefit;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import com.fobank.backend.domain.cardissuer.repository.CardIssuerRepository;
import com.fobank.backend.domain.cardproduct.repository.BenefitRepository;
import com.fobank.backend.domain.cardproduct.repository.CardProductRepository;
import com.fobank.backend.domain.cardproduct.repository.CardProductSpecifications;
import com.fobank.backend.domain.category.entity.Category;
import com.fobank.backend.domain.category.repository.CategoryRepository;
import com.fobank.backend.domain.usercard.dto.CardCreateRequestDTO;
import com.fobank.backend.domain.usercard.dto.CardCreateResponseDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CardProductService {
    private static final String CREATE_CARD_PRODUCT_PATH = "/creditCard/createCreditCardProduct";

    private final CardProductRepository cardProductRepository;
    private final CardIssuerRepository cardIssuerRepository;
    private final CategoryRepository categoryRepository;
    private final BenefitRepository benefitRepository;

    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    //공통 메서드
    private CardProductListItemDTO toListItem(CardProduct p) {
        String issuerNmEn = (p.getCardIssuer() != null) ? p.getCardIssuer().getCardIssuerNmEn() : null;

        return CardProductListItemDTO.builder()
                .cardUniqueNo(p.getCardUniqueNo())
                .cardPrdNm(p.getCardPrdNm())
                .cardPrdDscrpt(p.getCardPrdDscrpt())
                .baselinePerformance(p.getBaselinePerformance() == null ? null : String.valueOf(p.getBaselinePerformance()))
                .cardPrdLogoUrl(p.getCardPrdImgUrl())
                .createAvailability(p.getCreateAvail())
                .cardCreateUrl(p.getCardCreateUrl())
                .cardIssuerNmEn(issuerNmEn)
                .build();
    }

    private CardProductDetailResponseDTO.BenefitDTO toBenefitDTO(Benefit b) {
        return CardProductDetailResponseDTO.BenefitDTO.builder()
                .benefitCtgId(b.getCtg() != null ? String.valueOf(b.getCtg().getId()) : null)
                .benefitCtgNmEn(b.getCtg() != null ? b.getCtg().getCtgNmEn() : null)
                .dscntRate(toStringNumber(b.getDscntRate()))
                .build();
    }

    private String toStringNumber(Number n) {
        if (n == null) return null;
        if (n instanceof BigDecimal bd) return bd.stripTrailingZeros().toPlainString();
        return String.valueOf(n);
    }

    @Transactional
    public CardProductCreateResponseDTO createCardProduct(CardProductCreateRequestDTO request) {

        CardIssuer issuer = cardIssuerRepository.findById(request.getCardIssuerId())
                .orElseThrow(() -> new IllegalArgumentException("유효하지 않은 cardIssuerId: " + request.getCardIssuerId()));

        // 유틸 사용해서 SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createCreditCardProduct",
                ssafyOpenApiConfig,
                null // userKey 필요 없음
        );

        // SSAFY OpenAPI 요청 Body 구성
        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("cardIssuerCode", issuer.getCardIssuerCode());
        apiRequest.put("cardName", request.getCardPrdNm());
        apiRequest.put("baselinePerformance", request.getBaselinePerformance());
        apiRequest.put("maxBenefitLimit", "900000"); // 임의 값 넣기
        apiRequest.put("cardDescription",request.getCardPrdDscrpt());
        apiRequest.put("cardBenefits", request.getBenefits());

        try {
            // SSAFY OpenAPI 호출 (WebClient)
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(CREATE_CARD_PRODUCT_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                    })
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            Object recObject = apiResponse.get("REC");
            if (!(recObject instanceof Map)) {
                throw new IllegalStateException("REC 필드가 올바른 형식이 아닙니다.");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            CardProduct cardProduct = CardProduct.builder()
                    .cardIssuer(issuer)
                    .cardUniqueNo(rec.get("cardUniqueNo").toString())
                    .cardPrdNm(rec.get("cardName").toString())
                    .cardPrdDscrpt(rec.get("cardDescription").toString())
                    .baselinePerformance(Long.parseLong(rec.get("baselinePerformance").toString()))
                    .cardPrdImgUrl(request.getCardPrdImgUrl()) // request에서 img s3로 업로드하여 cloudFront 경로 추출 필요
                    .cardPrdSize(Long.parseLong(request.getCardPrdSize())) // 업로드한 이미지의 size 추출 필요
                    .createdAt(LocalDateTime.now())
                    .createAvail(true)
                    .cardCreateUrl(request.getCardCreateUrl())
                    .build();

            CardProduct savedProduct = cardProductRepository.save(cardProduct);

            Object benefitsObj = rec.get("cardBenefitsInfo");
            List<Long> savedBenefitIds = new ArrayList<>();

            if (benefitsObj instanceof List<?> benefitList && !benefitList.isEmpty()) {
                List<Benefit> toSave = new ArrayList<>(benefitList.size());

                for (Object o : benefitList) {
                    if (!(o instanceof Map)) continue;
                    @SuppressWarnings("unchecked")
                    Map<String, Object> bm = (Map<String, Object>) o;

                    String categoryCode = String.valueOf(bm.get("categoryId"));     // 예: "CG-9ca85f66311a23d"
                    String discountStr  = String.valueOf(bm.get("discountRate"));   // 예: "20.0"

                    // 카테고리 조회 (코드 기준)
                    Category ctg = categoryRepository.findByCtgCode(categoryCode)
                            .orElseThrow(() -> new IllegalArgumentException("잘못된 category code: " + categoryCode));

                    BigDecimal rate = (discountStr == null || discountStr.isBlank())
                            ? BigDecimal.ZERO
                            : new BigDecimal(discountStr);

                    Benefit benefit = new Benefit();
                    benefit.setCardPrd(cardProduct);
                    benefit.setCtg(ctg);
                    benefit.setDscntRate(rate);
                    toSave.add(benefit);
                }

                if (!toSave.isEmpty()) {
                    benefitRepository.saveAll(toSave);
                    toSave.forEach(b -> savedBenefitIds.add(b.getId()));
                }
            }

            String recCardTypeCode = String.valueOf(rec.get("cardTypeCode"));
            String recCardTypeName = String.valueOf(rec.get("cardTypeName"));
            String recMaxBenefit   = String.valueOf(rec.get("maxBenefitLimit"));
            String recIssuerCode   = String.valueOf(rec.get("cardIssuerCode"));
            String recIssuerName   = String.valueOf(rec.get("cardIssuerName"));


            return CardProductCreateResponseDTO.builder()
                    .cardPrdId(savedProduct.getId())
                    .cardUniqueNo(savedProduct.getCardUniqueNo())
                    .cardIssuerId(issuer.getId())
                    .cardIssuerCode(recIssuerCode)
                    .cardIssuerName(recIssuerName)
                    .cardPrdNm(savedProduct.getCardPrdNm())
                    .cardPrdDscrpt(savedProduct.getCardPrdDscrpt())
                    .baselinePerformance(savedProduct.getBaselinePerformance())
                    .maxBenefitLimit(recMaxBenefit)
                    .cardTypeCode(recCardTypeCode)
                    .cardTypeName(recCardTypeName)
                    .cardPrdImgUrl(savedProduct.getCardPrdImgUrl())
                    .cardPrdSize(savedProduct.getCardPrdSize())
                    .createAvail(savedProduct.getCreateAvail())
                    .cardCreateUrl(savedProduct.getCardCreateUrl())
                    .createdAt(savedProduct.getCreatedAt())
                    .benefitIds(savedBenefitIds)
                    .build();

        } catch (WebClientResponseException e) {
            // SSAFY OpenAPI 에러 본문 로그 찍기
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }

    }

    // 카드 상품 조회 (전체: page/size 둘 다 null일 때)
    @Transactional(readOnly = true)
    public CardProductListResponseDTO searchAll(CardProductSearchCriteria criteria) {
        List<CardProduct> list = cardProductRepository.findAll(
                CardProductSpecifications.withFilters(criteria)
        );

        List<CardProductListItemDTO> dtoList = list.stream()
                .map(this::toListItem)
                .collect(Collectors.toList());

        return CardProductListResponseDTO.builder()
                .page(0)
                .size(dtoList.size())
                .total(dtoList.size()) // int
                .cardPrdList(dtoList)
                .build();
    }

    // 카드 상품 조회 (페이징)
    @Transactional(readOnly = true)
    public CardProductListResponseDTO searchPaged(CardProductSearchCriteria criteria, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<CardProduct> result = cardProductRepository.findAll(
                CardProductSpecifications.withFilters(criteria),
                pageable
        );

        return CardProductListResponseDTO.builder()
                .page(page)
                .size(size)
                .total((int) result.getTotalElements())
                .cardPrdList(result.map(this::toListItem).getContent())
                .build();
    }



    @Transactional(readOnly = true)
    public CardProductDetailResponseDTO getCardProductDetail(String cardUniqueNo) {
        CardProduct cp = cardProductRepository.findByCardUniqueNoWithJoins(cardUniqueNo)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 카드 상품: " + cardUniqueNo));

        List<CardProductDetailResponseDTO.BenefitDTO> benefitDTOs = (cp.getBenefits() == null ? List.<Benefit>of() : cp.getBenefits())
                .stream()
                .sorted((b1, b2) -> {
                    String n1 = (b1.getCtg() != null ? b1.getCtg().getCtgNmEn() : "");
                    String n2 = (b2.getCtg() != null ? b2.getCtg().getCtgNmEn() : "");
                    return n1.compareToIgnoreCase(n2);
                })
                .map(this::toBenefitDTO)
                .toList();

        CardIssuer issuer = cp.getCardIssuer();

        return CardProductDetailResponseDTO.builder()
                .cardUniqueNo(cp.getCardUniqueNo())
                .cardPrdNmEn(cp.getCardPrdNm())
                .cardPrdDscrpt(cp.getCardPrdDscrpt())
                .baselinePerformance(toStringNumber(cp.getBaselinePerformance()))
                .cardPrdImgUrl(cp.getCardPrdImgUrl())
                .createAvail(cp.getCreateAvail())
                .cardCreateUrl(cp.getCardCreateUrl())
                .benefit(benefitDTOs)
                .cardIssuer(CardProductDetailResponseDTO.CardIssuerDTO.builder()
                        .cardIssuerNmEn(issuer != null ? issuer.getCardIssuerNmEn() : null)
                        .cardIssuerLogoUrl(issuer != null ? issuer.getCardIssuerLogoUrl() : null)
                        .build())
                .build();
    }




}
