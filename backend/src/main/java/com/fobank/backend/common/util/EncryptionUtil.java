package com.fobank.backend.common.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;

/**
 * ARC 번호 등 민감한 정보를 AES256으로 암호화/복호화하는 유틸 클래스
 * - 키는 application.yml 또는 환경변수에서 주입
 */
@Component
public class EncryptionUtil {

    private static final String ALGORITHM = "AES";

    private final String encryptionKey;

    // application.yml에서 security.encryption.key 값을 주입
    public EncryptionUtil(@Value("${security.encryption.key}") String encryptionKey) {
        this.encryptionKey = encryptionKey;
    }

    /**
     * 평문을 AES 암호화하여 byte[] 로 반환
     */
    public byte[] encrypt(String value) {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(encryptionKey.getBytes(), ALGORITHM);
            Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
            cipher.init(Cipher.ENCRYPT_MODE, secretKey);
            return cipher.doFinal(value.getBytes());
        } catch (Exception e) {
            throw new RuntimeException("ARC 암호화 실패", e);
        }
    }

    /**
     * 암호화된 byte[] 를 AES 복호화하여 평문 String 으로 반환
     */
    public String decrypt(byte[] encrypted) {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(encryptionKey.getBytes(), ALGORITHM);
            Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
            cipher.init(Cipher.DECRYPT_MODE, secretKey);
            return new String(cipher.doFinal(encrypted));
        } catch (Exception e) {
            throw new RuntimeException("ARC 복호화 실패", e);
        }
    }
}