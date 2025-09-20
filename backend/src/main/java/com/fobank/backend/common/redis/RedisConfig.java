package com.fobank.backend.common.redis;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {

        /**
         * RedisTemplate Bean 등록
         * - Redis에 데이터를 저장/조회할 때 사용하는 핵심 객체
         * - Key는 String, Value는 Object(JSON)으로 처리
         */
        RedisTemplate<String, Object> template = new RedisTemplate<>();

        // Redis 서버와의 연결을 담당
        template.setConnectionFactory(connectionFactory);

        // Key → String
        template.setKeySerializer(new StringRedisSerializer());

        // Value → JSON 직렬화/역직렬화
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());

        // Redis Hash 자료구조에서도 JSON 직렬화 사용
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());

        // 완성된 RedisTemplate Bean 반환
        return template;
    }
}