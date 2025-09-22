package com.fobank.backend.domain.notice;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "crawler.immigration")
public class CrawlerProperties {
    private String base = "https://www.immigration.go.kr/immigration_eng/1832/subview.do";
    private int pages = 3;                 // 긁을 페이지 수
    private int delayMs = 1200;            // 요청 간 간격
    private String userAgent = "ForBankBot/1.0 (+https://fobank.example)";
}
