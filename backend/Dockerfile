# build stage
FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /workspace
COPY gradlew gradlew
COPY gradle gradle
COPY build.gradle settings.gradle* ./
RUN chmod +x gradlew
COPY src src
# gradle 데몬/캐시 최소화 (선택)
ENV GRADLE_USER_HOME=/workspace/.gradle
RUN ./gradlew --no-daemon clean bootJar -x test

# runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# 타임존 설정 추가
ENV TZ=Asia/Seoul
RUN apk add --no-cache tzdata && \
    ln -sf /usr/share/zoneinfo/$TZ /etc/localtime && \
    echo $TZ > /etc/timezone \

COPY --from=builder /workspace/build/libs/*.jar app.jar
# 외부 application.yml 읽기
ENV SPRING_CONFIG_ADDITIONAL_LOCATION="file:/app/config/"
# JVM 옵션(선택)
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0"
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
