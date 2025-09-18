package com.fobank.backend.domain.notice.service;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.stereotype.Service;

@Service
public class NoticeRenderService {
    // HTML 정제
    public String sanitizeHtml(String html) {
        if (html == null) return "";
        // 링크/리스트/표/굵게 등 기본 허용
        return Jsoup.clean(html, Safelist.relaxed()
                .addTags("table","thead","tbody","tfoot","tr","th","td")
                .addAttributes(":all","style","class") // 필요한 만큼만
        );
    }

    // 아주 단순 요약(첫 300자)
    public String summarize(String text) {
        if (text == null) return null;
        text = text.trim();
        return text.length() > 300 ? text.substring(0,300) + "…" : text;
    }

    // 키워드 기반 카테고리
    public short classify(String title, String body) {
        String t = (title + " " + body).toLowerCase();
        if (t.contains("k-eta") || t.contains("visa")) return 1;       // Visa / K-ETA
        if (t.contains("tuberculosis") || t.contains("health")) return 2; // Healthcare
        if (t.contains("tax") || t.contains("withholding")) return 3;  // Tax
        if (t.contains("phishing") || t.contains("safety")) return 4;  // Safety
        if (t.contains("housing") || t.contains("rent")) return 5;     // Housing
        if (t.contains("recruit") || t.contains("job")) return 6;      // Jobs
        return 7; // Others
    }
}
