package com.fobank.backend.common.redis;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    /**
     * StringRedisTemplate Bean 등록
     * - Redis에서 제공하는 RedisTemplate의 문자열 특화 버전
     * - key, value를 모두 문자열로 다룸
     */
    @Bean
    public StringRedisTemplate stringRedisTemplate(RedisConnectionFactory connectionFactory) {

        // Redis 연결을 담당하는 템플릿 객체 생성
        StringRedisTemplate template = new StringRedisTemplate();

        // Redis 서버와의 연결정보(호스트, 포트 등)를 가진 ConnectionFactory 주입
        template.setConnectionFactory(connectionFactory);

        // Key → String 타입으로 직렬화 (ex. "refresh:1")
        template.setKeySerializer(new StringRedisSerializer());

        // Value → String 타입으로 직렬화 (ex. "ed98aFUAd4jn12d0..")
        template.setValueSerializer(new StringRedisSerializer());

        return template;
    }
}