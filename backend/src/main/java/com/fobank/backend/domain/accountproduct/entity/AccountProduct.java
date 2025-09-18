package com.fobank.backend.domain.accountproduct.entity;

import com.fobank.backend.domain.bank.entity.Bank;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "account_product")
public class AccountProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "acct_prd_id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bank_id", nullable = false)
    private Bank bank;

    @Size(max = 100)
    @NotNull
    @Column(name = "acct_prd_nm", nullable = false, length = 100)
    private String acctPrdNm;


    @Size(max = 100)
    @NotNull
    @Column(name = "acct_prd_nm_en", nullable = false, length = 100)
    private String acctPrdNmEn;

    @Size(max = 20)
    @NotNull
    @Column(name = "acct_prd_unique_no", nullable = false, length = 20)
    private String acctPrdUniqueNo;

    @Size(max = 255)
    @NotNull
    @Column(name = "acct_prd_dscrpt", nullable = false)
    private String acctPrdDscrpt;

    @NotNull
    @Column(name = "basis_inter_rate", nullable = false, precision = 5, scale = 3)
    private BigDecimal basisInterRate;

    @Column(name = "max_inter_rate", precision = 5, scale = 3)
    private BigDecimal maxInterRate;

    @Size(max = 255)
    @NotNull
    @Column(name = "acct_prd_inter_rate_dscrpt", nullable = false)
    private String acctPrdInterRateDscrpt;

    @Size(max = 255)
    @Column(name = "eligibility_criteria")
    private String eligibilityCriteria;

    @NotNull
    @ColumnDefault("1")
    @Column(name = "create_avail", nullable = false)
    @Builder.Default
    private Boolean createAvail = true;

    @Size(max = 500)
    @Column(name = "acct_create_url", length = 500)
    private String acctCreateUrl;

}