package com.fobank.backend.domain.card.controller;

import com.fobank.backend.domain.card.dto.BenefitCategoryCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCategoryCreateResponseDTO;
import com.fobank.backend.domain.card.dto.BenefitCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCreateResponseDTO;
import com.fobank.backend.domain.card.service.BenefitCategoryService;
import com.fobank.backend.domain.card.service.BenefitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/benefits")
@RequiredArgsConstructor
public class BenefitController {

    private final BenefitService benefitService;
    private final BenefitCategoryService benefitCategoryService;

    @PostMapping("/admin")
    public ResponseEntity<BenefitCreateResponseDTO> createBenefit(
            @Valid @RequestBody BenefitCreateRequestDTO requestDTO) {

        BenefitCreateResponseDTO responseDTO = benefitService.createBenefit(requestDTO);
        return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/admin/category")
    public ResponseEntity<BenefitCategoryCreateResponseDTO> createBenefitCategory(
            @Valid @RequestBody BenefitCategoryCreateRequestDTO requestDTO){
        System.out.println("createBenefitCategory");
        BenefitCategoryCreateResponseDTO responseDTO = benefitCategoryService.createBenefitCategory(requestDTO);
        return ResponseEntity.ok(responseDTO);
    }
}
