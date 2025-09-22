package com.fobank.backend.domain.merchant.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.category.entity.Category;
import com.fobank.backend.domain.category.repository.CategoryRepository;
import com.fobank.backend.domain.merchant.entity.Merchant;
import com.fobank.backend.domain.merchant.repository.MerchantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantService {

    private static final String INQUIRE_MERCHANT_LIST = "/edu/creditCard/inquireMerchantList";

    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    private final CategoryRepository categoryRepository;
    private final MerchantRepository merchantRepository;

    @Transactional
    public int saveData() {
        // 1) Header
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireMerchantList",
                ssafyOpenApiConfig,
                null // userKey 필요 없음
        );

        // 2) 요청 바디
        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);

        // 3) 호출
        Map<String, Object> apiResponse = ssafyWebClient.post()
                .uri(INQUIRE_MERCHANT_LIST)
                .bodyValue(apiRequest)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();

        if (apiResponse == null || !apiResponse.containsKey("REC")) {
            throw new IllegalStateException("싸피 OpenAPI 응답(REC)이 없습니다.");
        }

        Object recObj = apiResponse.get("REC");
        if (!(recObj instanceof List)) {
            throw new IllegalStateException("REC 필드가 배열(List) 형태가 아닙니다.");
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> recList = (List<Map<String, Object>>) recObj;
        if (recList.isEmpty()) {
            log.info("가맹점 리스트가 비어 있습니다.");
            return 0;
        }

        // 4) 필요 필드만 추출
        //    categoryId: 예) "CG-3fa85f6425e811e" (→ Category.ctgCode로 매핑)
        //    merchantName: 예) "현대오일뱅크"
        List<Merchant> toSave = new ArrayList<>();

        // 중복 insert 방지용 (카테고리+이름 기준)
        for (Map<String, Object> row : recList) {
            String categoryId = String.valueOf(row.get("categoryId"));   // = ctgCode
            String categoryName = String.valueOf(row.get("categoryName"));// 참고용
            String merchantName = String.valueOf(row.get("merchantName")); // 저장 대상
            String merchantUniqueNo = String.valueOf(row.get("merchantId"));

            if (categoryId == null || categoryId.isBlank() || merchantName == null || merchantName.isBlank()) {
                log.warn("잘못된 레코드(categoryId or merchantName 누락): {}", row);
                continue;
            }

            // 5) 카테고리 찾기 (ctgCode 기준)
            Optional<Category> ctgOpt = categoryRepository.findByCtgCode(categoryId);
            if (ctgOpt.isEmpty()) {
                // 필요시: 여기서 Category를 신규 생성하거나, 스킵할지 결정
                log.warn("카테고리(ctgCode={})가 없어 스킵합니다. (categoryName={})", categoryId, categoryName);
                continue;
            }
            Category ctg = ctgOpt.get();

            // 6) 이미 존재하는지 확인 (ctg + mchtNm 기준)
            boolean exists = merchantRepository.existsByCtg_IdAndMchtNm(ctg.getId(), merchantName);
            if (exists) {
                continue;
            }

            Merchant m = new Merchant();
            m.setCtg(ctg);
            m.setMchtNm(merchantName);
            m.setMchtUniqueaNo(Long.parseLong(merchantUniqueNo));

            toSave.add(m);
        }

        if (toSave.isEmpty()) {
            log.info("저장할 신규 가맹점이 없습니다.");
            return 0;
        }

        merchantRepository.saveAll(toSave);
        log.info("가맹점 {}건 저장 완료", toSave.size());
        return toSave.size();
    }
}
