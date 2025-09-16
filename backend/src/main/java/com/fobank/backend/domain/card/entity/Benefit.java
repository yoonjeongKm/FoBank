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



}