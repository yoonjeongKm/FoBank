package com.fobank.backend.domain.card.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "benefit")
public class Benefit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "benefit_id", nullable = false)
    private Integer id;

    @Lob
    @Column(name = "benefit_dscrpt")
    private String benefitDscrpt;

    @NotNull
    @Column(name = "dscnt_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal dscntRate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "benefit_ctg_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_benefit_category")
    )
    private BenefitCategory category;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_prd_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_benefit_card_prd")) // 제약명은 DB와 달라도 동작함
    private CardProduct cardProduct;

}