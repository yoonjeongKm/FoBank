package com.fobank.backend.domain.cardissuer.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "card_issuer")
public class CardIssuer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_issuer_id", nullable = false)
    private Long id;

    @Size(max = 30)
    @NotNull
    @Column(name = "card_issuer_code", nullable = false, length = 30)
    private String cardIssuerCode;

    @Size(max = 25)
    @NotNull
    @Column(name = "card_issuer_nm", nullable = false, length = 25)
    private String cardIssuerNm;

    @Size(max = 500)
    @NotNull
    @Column(name = "card_issuer_logo_url", nullable = false, length = 500)
    private String cardIssuerLogoUrl;

    @Column(name = "card_logo_filesize")
    private Long cardLogoFilesize;

    @NotNull
    @ColumnDefault("CURRENT_TIMESTAMP")
    @Column(name = "card_logo_created_at", nullable = false)
    private LocalDateTime cardLogoCreatedAt;

    @Size(max = 50)
    @Column(name = "card_issuer_nm_en", length = 50)
    private String cardIssuerNmEn;

}