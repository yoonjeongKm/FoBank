package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.BenefitCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCreateResponseDTO;
import com.fobank.backend.domain.card.entity.Benefit;
import com.fobank.backend.domain.card.repoeitory.BenefitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BenefitServiceImpl implements BenefitService {

    private final BenefitRepository benefitRepository;

    @Override
    @Transactional
    public BenefitCreateResponseDTO createBenefit(BenefitCreateRequestDTO requestDTO) {
        Benefit entity = new Benefit();
        entity.setBenefitDscrpt(requestDTO.getBenefitDscrpt());
        entity.setDscntRate(requestDTO.getDscntRate());

        Benefit saved = benefitRepository.save(entity);

        return BenefitCreateResponseDTO.builder()
                .id(saved.getId())
                .benefitDscrpt(saved.getBenefitDscrpt())
                .dscntRate(saved.getDscntRate())
                .build();
    }
}
