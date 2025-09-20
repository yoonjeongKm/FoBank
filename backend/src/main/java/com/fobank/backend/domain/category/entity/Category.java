package com.fobank.backend.domain.category.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "category")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ctg_id", nullable = false)
    private Long id;

    @Size(max = 50)
    @NotNull
    @Column(name = "ctg_nm", nullable = false, length = 50)
    private String ctgNm;

    @Size(max = 50)
    @Column(name = "ctg_nm_en", length = 50)
    private String ctgNmEn;

    @Lob
    @Column(name = "ctg_dscrt")
    private String ctgDscrt;

    @Size(max = 30)
    @Column(name = "ctg_code", length = 30)
    private String ctgCode;

}