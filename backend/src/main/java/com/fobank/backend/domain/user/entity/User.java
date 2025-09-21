package com.fobank.backend.domain.user.entity;

import com.fobank.backend.domain.agreement.entity.UserAgreement;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

//TODO: JPA Auditing 활성화
@Entity
@Table(name = "user")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class) // JPA Auditing 사용 (생성/수정 시각 자동 처리 가능)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // AUTO_INCREMENT
    @Column(name = "user_id")
    private Long userId; // 유저 id

    /*
    * @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "primary_acct_id", referencedColumnName = "acct_id")
    * */
    @Column(name = "primary_acct_id")
    private Long primaryAcctId; // 주계좌 id

    /*
    * @ManyToOne(fetch = FetchType.LAZY)
      @JoinColumn(name = "primary_card_id", referencedColumnName = "card_id")*/
    @Column(name = "primary_card_id")
    private Long primaryCardId; // 주카드 id

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    @Builder.Default
    private Role role = Role.USER; // 기본 USER(USER, ADMIN)

    @Column(name = "email", nullable = false, length = 100, unique = true)
    private String email; // 유저 email

    @Column(name = "phone_no", nullable = false, length = 20, unique = true)
    private String phoneNo; // 유저 핸드폰 번호

    @Column(name = "first_nm", nullable = false, length = 50)
    private String firstNm; // 이름

    @Column(name = "middle_nm", length = 50)
    private String middleNm; // 중간 이름

    @Column(name = "last_nm", nullable = false, length = 50)
    private String lastNm; // 성

    // INSERT/UPDATE 시 이 필드를 제외하고 SQL을 생성
    //SELECT 시에는 DB에서 채워준 값이 엔티티로 매핑
    @Column(name = "full_nm", nullable = false, length = 150, insertable = false, updatable = false)
    private String fullNm; // 전체 이름 (DB에서 자동 생성되는 컬럼 GENERATED COLUMN)

    @Column(name = "user_key", nullable = false, length = 60, unique = true)
    private String userKey;

    // ---------------- ARC ----------------
    @Column(name = "nationality", length = 50)
    private String nationality; // 국적

    @Column(name = "arc_no", nullable = false, columnDefinition = "VARBINARY(512)")
    private byte[] arcNo; // 외국인 등록번호 (암호화된 값, byte[]로 저장)

    @Column(name = "arc_serial_no")
    private String arcSerialNo; // ARC 일련번호

    @Column(name = "arc_gender", length = 1)
    private String arcGender; // 성별 (M/F)

    @Column(name = "arc_visa_type", length = 20)
    private String arcVisaType; // 비자 유형

    @Column(name = "arc_issue_date", nullable = false)
    private LocalDate arcIssueDate; // ARC 발급일

    @Column(name = "arc_expiry_date")
    private LocalDate arcExpiryDate; // ARC 만료일

    @Column(name = "arc_issuing_auth", length = 50)
    private String arcIssuingAuth; // 발급기관

    // ---------------- 인증/보안 ----------------
    @Column(name = "pin_hash", nullable = false, length = 255)
    private String pinHash; //  6자리 간편 PIN 코드 해시 (원문 저장 금지, BCrypt/Argon2 사용)

    @Column(name = "preferred_lang", nullable = false, length = 10)
    private String preferredLang; // 사용자가 선택한 서비스 언어 (ISO 코드: ko-KR, en-US 등)

    @Column(name = "is_active", nullable = false, columnDefinition = "BOOLEAN DEFAULT TRUE")
    @Builder.Default
    private Boolean isActive = true; // 계정 활성 여부 (TRUE=정상, FALSE=탈퇴/차단)

    @Column(name = "anonymized", nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    @Builder.Default
    private Boolean anonymized = false; // 익명화 여부(탈퇴 후 데이터 익명 처리)

    @CreatedDate
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt; // 가입 일시

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt; // 정보 수정 일시

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt; // 탈퇴 일시 (soft delete 시 사용)

    @Column(name = "is_locked", nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    @Builder.Default
    private Boolean isLocked = false; // 계정 잠금 여부 (비밀번호 5회 이상 오류 시 차단)

    @Column(name = "pin_fail_count", nullable = false, columnDefinition = "INT DEFAULT 0")
    @Builder.Default
    private Integer pinFailCount = 0; // PIN 실패 횟수 (최대 5회, 이후 is_locked 처리)

    // ===================== 도메인 메서드 =====================

    /** PIN 실패 횟수 증가 (5회 이상이면 자동 잠금) */
    public void increasePinFailCount() {
        this.pinFailCount += 1;
        if (this.pinFailCount >= 5) {
            this.isLocked = true;
        }
    }

    /** PIN 실패 횟수 초기화 */
    public void resetPinFailCount() {
        this.pinFailCount = 0;
    }

    /** 계정 잠금 처리 */
    public void lockAccount() {
        this.isLocked = true;
    }

    /** 계정 잠금 해제 (본인인증 후 해제 시 사용) */
    public void unlockAccount() {
        this.isLocked = false;
        this.pinFailCount = 0;
    }

    // ---------------- 약관 동의 ----------------
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<UserAgreement> agreements = new ArrayList<>();

    /**
     * 일반 사용자 생성 (회원가입 시 사용)
     */
    public static User createUser(
            String email,
            String phoneNo,
            String firstNm,
            String middleNm,
            String lastNm,
            String nationality,
            byte[] arcNo,
            String arcSerialNo,
            String arcGender,
            String arcVisaType,
            LocalDate arcIssueDate,
            LocalDate arcExpiryDate,
            String arcIssuingAuth,
            String pinHash,
            String preferredLang,
            String userKey,
            List<UserAgreement> agreements
    ) {
        User user = User.builder()
                .email(email)
                .phoneNo(phoneNo)
                .firstNm(firstNm)
                .middleNm(middleNm)
                .lastNm(lastNm)
                .nationality(nationality)
                .arcNo(arcNo)
                .arcSerialNo(arcSerialNo)
                .arcGender(arcGender)
                .arcVisaType(arcVisaType)
                .arcIssueDate(arcIssueDate)
                .arcExpiryDate(arcExpiryDate)
                .arcIssuingAuth(arcIssuingAuth)
                .pinHash(pinHash)
                .preferredLang(preferredLang)
                .role(Role.USER)   // 기본 USER
                .isActive(true)
                .anonymized(false)
                .isLocked(false)
                .pinFailCount(0)
                .userKey(userKey)
                .build();

        if (agreements != null) {
            agreements.forEach(agr -> agr.setUser(user));
            user.getAgreements().addAll(agreements);
        }

        return user;
    }

    /**
     * 관리자 계정 생성 (내부용)
     */
    public static User createAdmin(
            String email,
            String phoneNo,
            String firstNm,
            String lastNm,
            String pinHash,
            String userKey
    ) {
        return User.builder()
                .email(email)
                .phoneNo(phoneNo)
                .firstNm(firstNm)
                .lastNm(lastNm)
                .pinHash(pinHash)
                .arcNo("ADMIN-ARC".getBytes())         // 더미 ARC 번호
                .arcIssueDate(LocalDate.now())        // 생성 시점 날짜로 기본값
                .preferredLang("ko-KR")               // 기본 언어를 한국어로
                .role(Role.ADMIN)                     // ADMIN 고정
                .isActive(true)
                .anonymized(false)
                .isLocked(false)
                .pinFailCount(0)
                .userKey(userKey) // userKey
                .build();
    }
}
