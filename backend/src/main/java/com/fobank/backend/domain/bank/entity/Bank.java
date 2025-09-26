package com.fobank.backend.domain.bank.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(
        name = "bank",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_bank_code", columnNames = "bank_code")
        }
)
public class Bank {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bank_id", nullable = false)
    private Long id;

    @Size(max = 25)
    @NotNull
    @Column(name = "bank_nm", nullable = false, length = 25)
    private String bankNm;

    @Size(max = 50)
    @NotNull
    @Column(name = "bank_nm_en", nullable = false, length = 50)
    private String bankNmEn;

    @Size(max = 20)
    @NotNull
    @Column(name = "bank_code", nullable = false, length = 20)
    private String bankCode;

    @Size(max = 500)
    @NotNull
    @Column(name = "bank_logo_url", nullable = false, length = 500)
    private String bankLogoUrl;

    @Column(name = "bank_logo_filesize")
    private Long bankLogoFilesize;

    @NotNull
    @ColumnDefault("CURRENT_TIMESTAMP")
    @Builder.Default
    @Column(name = "bank_logo_created_at", nullable = false)
    private LocalDateTime bankLogoCreatedAt = LocalDateTime.now();

}