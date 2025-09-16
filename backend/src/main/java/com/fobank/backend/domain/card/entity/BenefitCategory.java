package com.fobank.backend.domain.card.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "benefit_category")
public class BenefitCategory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "benefit_ctg_id", nullable = false)
    private Integer id;

    @Size(max = 50)
    @NotNull
    @Column(name = "benefit_ctg_nm", nullable = false, length = 50)
    private String benefitCtgNm;

}