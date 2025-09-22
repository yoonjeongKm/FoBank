package com.fobank.backend.domain.merchant.controller;

import com.fobank.backend.domain.merchant.service.MerchantService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Merchant", description = "가맹점 관련 API")
@RestController
@RequestMapping("/api/merchant")
@RequiredArgsConstructor
@Slf4j
public class MerchantController {

    private final MerchantService merchantService;

    @GetMapping("/save")
    public String saveData(){
        merchantService.saveData();

        return "success";
    }
}
