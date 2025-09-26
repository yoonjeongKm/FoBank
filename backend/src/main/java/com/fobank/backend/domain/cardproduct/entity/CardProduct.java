package com.fobank.backend.domain.cardproduct.entity;

import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.Instant;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "card_product")
public class CardProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_prd_id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_issuer_id", nullable = false)
    private CardIssuer cardIssuer;

    @Builder.Default
    @OneToMany(mappedBy = "cardPrd", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude // Lombok 순환참조 방지
    private java.util.List<Benefit> benefits = new java.util.ArrayList<>();


    @Size(max = 20)
    @NotNull
    @Column(name = "card_unique_no", nullable = false, length = 20)
    private String cardUniqueNo;

    @Size(max = 50)
    @NotNull
    @Column(name = "card_prd_nm", nullable = false, length = 50)
    private String cardPrdNm;

    @Lob
    @Column(name = "card_prd_dscrpt")
    private String cardPrdDscrpt;

    @Column(name = "baseline_performance")
    private Long baselinePerformance;

    @Size(max = 500)
    @Column(name = "card_prd_img_url", length = 500)
    private String cardPrdImgUrl;

    @Column(name = "card_prd_size")
    private Long cardPrdSize;

    @ColumnDefault("CURRENT_TIMESTAMP")
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @NotNull
    @ColumnDefault("1")
    @Builder.Default
    @Column(name = "create_avail", nullable = false)
    private Boolean createAvail = false;

    @Size(max = 500)
    @Column(name = "card_create_url", length = 500)
    private String cardCreateUrl;

}