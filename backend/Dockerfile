# build
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace
COPY gradlew gradlew
COPY gradle gradle
COPY build.gradle settings.gradle* ./
RUN chmod +x gradlew
COPY src src
RUN ./gradlew clean bootJar -x test

# runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /workspace/build/libs/*.jar app.jar

# 외부 설정 파일(application.yml) 추가 경로
ENV SPRING_CONFIG_ADDITIONAL_LOCATION="file:/app/config/"
# 필요 시 JVM 메모리 옵션
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0"
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
