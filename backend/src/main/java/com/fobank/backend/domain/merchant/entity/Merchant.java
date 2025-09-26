package com.fobank.backend.domain.merchant.entity;

import com.fobank.backend.domain.category.entity.Category;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Getter
@Setter
@Entity
@Table(name = "merchant")
public class Merchant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "mcht_id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "ctg_id", nullable = false)
    private Category ctg;

    @Size(max = 100)
    @NotNull
    @Column(name = "mcht_nm", nullable = false, length = 100)
    private String mchtNm;

    @Size(max = 100)
    @NotNull
    @Column(name="mcht_nm_en", nullable = false, length = 100)
    private String mchtNmEn;

    @NotNull
    @Column(name = "mcht_unique_no", nullable = false, length = 100)
    private Long mchtUniqueNo;

}