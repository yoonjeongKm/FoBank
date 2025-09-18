package com.fobank.backend.domain.notice.service;

import com.fobank.backend.domain.notice.entity.Notice;
import com.fobank.backend.domain.notice.entity.NoticeAttachment;
import com.fobank.backend.domain.notice.entity.NoticeSource;
import com.fobank.backend.domain.notice.repository.NoticeAttachmentRepository;
import com.fobank.backend.domain.notice.repository.NoticeSourceRepository;
import lombok.RequiredArgsConstructor;
import org.apache.commons.codec.digest.DigestUtils;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationContext;


import java.net.URL;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Korea Immigration Service (EN) - What's new (bbs no=229)
 * 리스트: https://www.immigration.go.kr/bbs/immigration_eng/229/artclList.do?page=1
 * 상세:   /bbs/immigration_eng/229/*view.do
 */
@Service
@RequiredArgsConstructor
public class ImmigrationCrawler {

    private static final String LIST_BASE = "https://www.immigration.go.kr/bbs/immigration_eng/229/artclList.do";
    private static final String USER_AGENT = "ForBankBot/1.0 (+https://fobank.example)";
    private static final int MAX_PAGES = 1;
    private static final int TIMEOUT_MS = 15000;
    private static final int DELAY_MS = 0;

    private final NoticeSourceRepository sourceRepo;
    private final NoticeAttachmentRepository attRepo;
    private final NoticeSyncService syncService;

    /** 30분마다 실행 */
    @Scheduled(cron = "0 0/30 * * * *")
    @Transactional
    public void crawl() throws Exception {
        System.out.println("[Crawler] tick");
        for (int page = 1; page <= MAX_PAGES; page++) {
            String listUrl = LIST_BASE + "?page=" + page;
            Document listDoc = Jsoup.connect(listUrl)
                    .userAgent(USER_AGENT)
                    .referrer("https://www.immigration.go.kr/immigration_eng")
                    .header("Accept-Language", "en-US,en;q=0.9")
                    .timeout(TIMEOUT_MS)
                    .get();

            List<String> detailUrls = extractDetailLinks(listDoc);
            System.out.println("[Crawler] list=" + listUrl + " | anchors=" + listDoc.select("a[href]").size() + " | detailUrls=" + detailUrls.size());


            for (String detailUrl : detailUrls) {
                String key = buildArticleKey(detailUrl);
                if (sourceRepo.findBySrcArticleKey(key).isPresent()) continue;

                Document detail = Jsoup.connect(detailUrl)
                        .userAgent(USER_AGENT)
                        .timeout(TIMEOUT_MS)
                        .get();

                Element viewWrap = detail.selectFirst("div._fnctWrap._articleTable._mojView");
                if (viewWrap == null) continue;

                String title = textOrEmpty(viewWrap.selectFirst(".artclViewTitle"));

                // Date 라벨이 있는 dl의 dd
                Element dateDd = viewWrap.selectFirst(".infor dl:has(dt:matchesOwn(^\\s*Date\\s*$)) dd");
                if (dateDd == null) dateDd = viewWrap.selectFirst(".infor dl dd");
                LocalDateTime noticeDate = parseDate(textOrEmpty(dateDd));

                // 본문
                Element contentEl = viewWrap.selectFirst(".artclView");
                String contentHtml = contentEl == null ? "" : absolutize(detail, contentEl);
                String contentText = contentEl == null ? "" : contentEl.text();

                // 첨부
                List<AttachmentRow> atts = new ArrayList<>();
                Elements attAs = detail.select(".artclItem.viewForm .artclForm .fileList a[href]");
                for (Element a : attAs) {
                    String href = a.absUrl("href");
                    if (href == null || href.isBlank()) continue;
                    String name = a.hasAttr("download") ? a.attr("download") : a.text();
                    atts.add(new AttachmentRow(name, href, extOf(name)));
                }

                // Source 저장
                NoticeSource src = new NoticeSource();
                src.setSrcUrl(detailUrl);
                src.setSrcArticleKey(key);
                src.setTitleRaw(title);
                src.setNoticeDate(noticeDate);
                src.setContentHtml(contentHtml);
                src.setContentText(contentText);
                src.setContentHash(DigestUtils.sha256Hex(contentText));
                sourceRepo.save(src);

                // Notice 가공/저장
                Long noticeId = syncService.upsertNoticeFromSource(src.getNoticeSrcId());

                // 첨부 싹 갈아끼우기
                if (!atts.isEmpty() && noticeId != null) {
                    attRepo.deleteAll(attRepo.findByNotice_NoticeIdOrderByAttchIdAsc(noticeId));
                    for (AttachmentRow r : atts) {
                        NoticeAttachment na = new NoticeAttachment();
                        Notice ref = new Notice();
                        ref.setNoticeId(noticeId);
                        na.setNotice(ref);
                        na.setFileNm(r.getName());
                        na.setUrl(r.getUrl());
                        na.setFileExt(r.getExt());
                        attRepo.save(na);
                    }
                }

                Thread.sleep(DELAY_MS);
            }
        }
        System.out.println("[Crawler] end");
    }

    /** 리스트 페이지에서 상세보기 링크 모으기 */
    // imports 위에 추가 필요:
// import java.util.regex.Matcher;
// import java.util.regex.Pattern;

    private List<String> extractDetailLinks(Document doc) {
        Set<String> out = new LinkedHashSet<>();

        // 1) 일반 a[href] 링크에서 캐치
        for (Element a : doc.select("a[href]")) {
            String href = a.attr("href");
            String abs = a.absUrl("href"); // Jsoup가 baseUri로 절대화

            String pick = (abs != null && !abs.isBlank()) ? abs : href;
            if (pick == null || pick.isBlank()) continue;

            // immigration bbs/서브뷰 상세 패턴 모두 허용
            if (pick.contains("/bbs/immigration_eng/") && (pick.contains("view.do") || pick.contains("artclView.do"))) {
                out.add(pick);
                continue;
            }
            // 일부 페이지는 subview.do로 바로 상세를 보여주므로 이것도 허용 (Information>What's new 하위)
            if (pick.contains("/immigration_eng/1832/subview.do")) {
                out.add(pick);
            }
        }

        // 2) onclick 자바스크립트에서 상세 URL 추출 (예: onclick="goView('...artclView.do?no=123&...')")
        Pattern p = Pattern.compile("(?:/bbs/immigration_eng/\\d+/(?:artclView|view)\\.do\\?[^'\"\\s]+)");
        for (Element el : doc.select("[onclick]")) {
            String on = el.attr("onclick");
            if (on == null || on.isBlank()) continue;
            Matcher m = p.matcher(on);
            while (m.find()) {
                String path = m.group(0);
                String abs = toAbs(doc.baseUri(), path);
                out.add(abs);
            }
        }

        return new ArrayList<>(out);
    }

    private String toAbs(String base, String path) {
        // base가 https://www.immigration.go.kr/bbs/immigration_eng/229/artclList.do 처럼 온다고 가정
        if (path.startsWith("http")) return path;
        // 루트 기준
        if (path.startsWith("/")) {
            return "https://www.immigration.go.kr" + path;
        }
        // 상대경로면 artclList.do의 디렉토리 기준으로
        int idx = base.lastIndexOf('/');
        String dir = (idx > 7) ? base.substring(0, idx + 1) : base; // 7 ~ 'https://'
        return dir + path;
    }


    /** 상세 URL로부터 고유키 생성 */
    private String buildArticleKey(String url) {
        try {
            String q = new URL(url).getQuery();
            if (q != null) {
                for (String p : q.split("&")) {
                    String s = p.trim();
                    if (s.startsWith("no="))        return "no=" + s.substring(3);
                    if (s.startsWith("artclSeq="))  return s;
                    if (s.startsWith("bbsSeq="))    return s;
                }
            }
        } catch (Exception ignore) {}
        return DigestUtils.sha256Hex(url);
    }

    /** "2025.07.31" → 자정 시간 */
    private LocalDateTime parseDate(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String s = raw.trim();
        try {
            LocalDate d = LocalDate.parse(s, DateTimeFormatter.ofPattern("yyyy.MM.dd"));
            return d.atStartOfDay();
        } catch (Exception e) {
            return null;
        }
    }

    /** null-safe text */
    private String textOrEmpty(Element el) {
        return el == null ? "" : el.text().trim();
    }

    /** 본문 내부 src/href 절대경로화 후 HTML 반환 */
    private String absolutize(Document detailDoc, Element contentEl) {
        for (Element e : contentEl.select("[src]")) {
            String abs = e.absUrl("src");
            if (!abs.isBlank()) e.attr("src", abs);
        }
        for (Element e : contentEl.select("a[href]")) {
            String abs = e.absUrl("href");
            if (!abs.isBlank()) e.attr("href", abs);
        }
        detailDoc.outputSettings().prettyPrint(false);
        return contentEl.html();
    }

    /** 파일 확장자 추출 */
    private String extOf(String name) {
        if (name == null) return null;
        int dot = name.lastIndexOf('.');
        return (dot > -1 && dot < name.length() - 1) ? name.substring(dot + 1).toLowerCase(Locale.ROOT) : null;
    }

    /** 단순 DTO */
    private static class AttachmentRow {
        private final String name;
        private final String url;
        private final String ext;

        AttachmentRow(String name, String url, String ext) {
            this.name = name;
            this.url = url;
            this.ext = ext;
        }
        public String getName() { return name; }
        public String getUrl()  { return url; }
        public String getExt()  { return ext; }
    }
}
