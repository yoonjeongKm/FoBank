package com.fobank.backend.domain.accountproduct.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.accountproduct.dto.AccountProductDetailResponseDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductListItemDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductListResponseDTO;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.accountproduct.service.parser.BankCodeParser;
import com.fobank.backend.domain.accountproduct.service.parser.RateRangeParser;
import com.fobank.backend.domain.accountproduct.service.util.RateFormatUtil;
import com.fobank.backend.domain.accountproduct.service.validator.BankCodeValidator;
import com.fobank.backend.domain.accountproduct.spec.AccountProductSpecs;
import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountProductQueryService {
    private final AccountProductRepository accountProductRepository;
    private final RateRangeParser rateRangeParser;
    private final BankCodeParser bankCodeParser;
    private final BankCodeValidator bankCodeValidator;

    public AccountProductListResponseDTO getAccountProductList(Integer page, Integer size, String rateParam, String bankCode) {

        // 1) 페이지네이션 파라미터 검증
        if(page!= null && page < 1) throw new CustomException(ErrorCode.INVALID_PAGINATION, "페이지는 1 이상의 값이어야 합니다.");
        if(size!= null && size < 1) throw new CustomException(ErrorCode.INVALID_PAGINATION, "사이즈는 1 이상의 값이어야 합니다.");

        // 2) 정렬 (maxInterRate 내림차순, id 오름차순)
        Sort sort = Sort.by(Sort.Order.desc("maxInterRate"), Sort.Order.asc("id"));

        // 3) rate 범위 파싱 (예: "0,4" → min=0, max=4)
        AccountProductSpecs.RateRange rateRange = rateRangeParser.parseStrict(rateParam);
        List<String> bankCodes = bankCodeParser.parseOrNull(bankCode);

        // 3.5) bankCodes 존재 검증
        bankCodeValidator.validateBankCodesExist(bankCodes);

        // 4) 스펙 조립
        Specification<AccountProduct> spec = Specification.allOf(
                AccountProductSpecs.createAvailTrue(),
                AccountProductSpecs.rateIndexRangeFilter(rateRange),
                AccountProductSpecs.bankCodeIn(bankCodes)
        );

        // 5) 페이징/전체 조회
        final Page<AccountProduct> pageData;
        if(page == null || size == null){
            List<AccountProduct> all = accountProductRepository.findAll(spec, sort);
            pageData = new PageImpl<>(all, Pageable.unpaged(), all.size());
        } else {
            Pageable pageable = PageRequest.of(page - 1, size, sort);
            pageData = accountProductRepository.findAll(spec, pageable);
        }

        // 6) DTO 변환
        List<AccountProductListItemDTO> items = pageData.getContent().stream()
                .map(ap -> AccountProductListItemDTO.builder()
                        .acctPrdId(ap.getId())
                        .acctPrdNm(ap.getAcctPrdNm())
                        .acctPrdNmEn(ap.getAcctPrdNmEn())
                        .basisInterRate(RateFormatUtil.pct(ap.getBasisInterRate()))
                        .maxInterRate(RateFormatUtil.pct(ap.getMaxInterRate()))
                        .acctPrdUniqueNo(ap.getAcctPrdUniqueNo())
                        .bank(BankListItemDTO.builder()
                                .bankCode(ap.getBank().getBankCode())
                                .bankNm(ap.getBank().getBankNm())
                                .bankNmEn(ap.getBank().getBankNmEn())
                                .bankLogoUrl(ap.getBank().getBankLogoUrl())
                                .build())
                        .build())
                .toList();

        // 7) 응답 DTO 조립
        int currentPage = (page == null || size == null) ? 1 : pageData.getNumber() + 1;
        int pageSize = (page == null || size == null) ? items.size() : pageData.getSize();

        return AccountProductListResponseDTO.builder()
                .page(currentPage)
                .size(pageSize)
                .total(pageData.getTotalElements())
                .acctPrdList(items)
                .build();
    }

    public AccountProductDetailResponseDTO getAccountProductDetail(String acctPrdId) {
        // 1) 상품 조회
        AccountProduct ap = accountProductRepository.findByAcctPrdUniqueNo(acctPrdId)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_PRODUCT_NOT_FOUND));

        // 2) DTO 변환 및 반환
        return AccountProductDetailResponseDTO.builder()
                .acctPrdId(ap.getId())
                .acctNm(ap.getAcctPrdNm())
                .basisInterRate(RateFormatUtil.pct(ap.getBasisInterRate()))
                .maxInterRate(RateFormatUtil.pct(ap.getMaxInterRate()))
                .acctPrdInterRateDscrpt(ap.getAcctPrdInterRateDscrpt())
                .eligibilityCriteria(ap.getEligibilityCriteria())
                .acctCreateUrl(ap.getAcctCreateUrl())
                .bank(BankListItemDTO.builder()
                        .bankCode(ap.getBank().getBankCode())
                        .bankNm(ap.getBank().getBankNm())
                        .bankNmEn(ap.getBank().getBankNmEn())
                        .bankLogoUrl(ap.getBank().getBankLogoUrl())
                        .build())
                .build();
    }

}
