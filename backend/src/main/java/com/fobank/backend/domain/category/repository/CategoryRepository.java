package com.fobank.backend.domain.category.repository;


import com.fobank.backend.domain.category.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByCtgCode(String ctgCode);
}
