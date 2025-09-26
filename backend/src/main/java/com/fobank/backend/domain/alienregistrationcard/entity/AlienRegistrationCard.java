package com.fobank.backend.domain.alienregistrationcard.entity;


import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;


@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "alien_registration_card",
        indexes = {
                @Index(name = "idx_arc_no", columnList = "arc_no"),
                @Index(name = "idx_arc_nm_issue_date", columnList = "arc_nm, arc_issue_date")
        })
public class AlienRegistrationCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "arc_id", nullable = false)
    private Long arcId;

    @Column(name = "arc_nm", nullable = false, length = 150)
    private String arcNm;

    // VARBINARY(512) -> byte[]
    @Column(name = "arc_no", nullable = false, columnDefinition = "VARBINARY(512)")
    private byte[] arcNo;

    @Column(name = "arc_issue_date", nullable = false)
    private LocalDate arcIssueDate;

    @Column(name = "arc_serial_no", length = 20)
    private String arcSerialNo; // NULL 허용
}