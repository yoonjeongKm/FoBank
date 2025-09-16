package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.BenefitCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCreateResponseDTO;
import com.fobank.backend.domain.card.entity.Benefit;
import com.fobank.backend.domain.card.entity.BenefitCategory;
import com.fobank.backend.domain.card.entity.CardProduct;
import com.fobank.backend.domain.card.repoeitory.BenefitCategoryRepository;
import com.fobank.backend.domain.card.repoeitory.BenefitRepository;
import com.fobank.backend.domain.card.repoeitory.CardProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BenefitServiceImpl implements BenefitService {

    private final BenefitRepository benefitRepository;
    private final BenefitCategoryRepository benefitCategoryRepository;
    private final CardProductRepository cardProductRepository;

    @Override
    @Transactional
    public BenefitCreateResponseDTO createBenefit(BenefitCreateRequestDTO requestDTO) {
        BenefitCategory categoryRef =
                benefitCategoryRepository.getReferenceById(requestDTO.getBenefitCategoryId());
        CardProduct cardRef =
                cardProductRepository.getReferenceById(requestDTO.getCardPrdId());

        Benefit entity = new Benefit();
        entity.setBenefitDscrpt(requestDTO.getBenefitDscrpt());
        entity.setDscntRate(requestDTO.getDscntRate());
        entity.setCategory(categoryRef);
        entity.setCardProduct(cardRef);

        try {
            Benefit saved = benefitRepository.saveAndFlush(entity);

            return BenefitCreateResponseDTO.builder()
                    .id(saved.getId())
                    .benefitDscrpt(saved.getBenefitDscrpt())
                    .dscntRate(saved.getDscntRate())
                    .build();
        } catch (DataIntegrityViolationException e) {
            throw new IllegalArgumentException(
                    "Invalid foreign key(s): categoryId=" + requestDTO.getBenefitCategoryId()
                            + ", cardPrdId=" + requestDTO.getCardPrdId(), e);
        }
    }
}
