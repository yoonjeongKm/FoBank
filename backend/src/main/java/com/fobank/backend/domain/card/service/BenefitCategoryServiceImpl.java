package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.BenefitCategoryCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCategoryCreateResponseDTO;
import com.fobank.backend.domain.card.entity.BenefitCategory;
import com.fobank.backend.domain.card.repository.BenefitCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BenefitCategoryServiceImpl implements BenefitCategoryService {

    private final BenefitCategoryRepository repository;

    @Override
    @Transactional
    public BenefitCategoryCreateResponseDTO createBenefitCategory(BenefitCategoryCreateRequestDTO requestDTO) {
        BenefitCategory entity = new BenefitCategory();
        entity.setBenefitCtgNm(requestDTO.getBenefitCtgNm());

        BenefitCategory saved = repository.save(entity);

        return BenefitCategoryCreateResponseDTO.builder()
                .id(saved.getId())
                .benefitCtgNm(saved.getBenefitCtgNm())
                .build();
    }
}
