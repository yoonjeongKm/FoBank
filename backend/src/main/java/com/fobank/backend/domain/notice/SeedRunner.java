package com.fobank.backend.domain.notice;

import com.fobank.backend.domain.notice.entity.NoticeCategory;
import com.fobank.backend.domain.notice.repository.NoticeCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component @RequiredArgsConstructor
public class SeedRunner implements CommandLineRunner {
    private final NoticeCategoryRepository repo;

    @Override public void run(String... args) {
        if (repo.count() == 0) {
            String[] cats = {"Visa / K-ETA","Healthcare","Tax","Safety","Housing","Jobs","Others"};
            for (String nm : cats) {
                NoticeCategory c = new NoticeCategory();
                c.setCtgNm(nm);
                repo.save(c);
            }
        }
    }
}
