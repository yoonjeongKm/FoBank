# FoBank 포팅 매뉴얼 (Docker & GitLab Runner)

> 이 문서는 GitLab 저장소를 클론한 뒤, 동일한 인프라에서 **빌드·배포**할 수 있도록 정리한 포팅 매뉴얼입니다. 운영/개발 환경 모두 Docker 기반으로 구성되며, **Nginx 리버스 프록시 하에 Backend(API)만 공개**됩니다. (프론트는 **Expo 앱**으로 구동)

---

## 0) 시스템 개요

* **서비스명:** *FoBank – 한국 거주 외국인을 위한 금융 서비스 (공지·계좌상품·SMS 인증 등)*
* **아키텍처:** Nginx(리버스 프록시) ↔ **Back(Spring Boot)** ↔ MySQL, Redis ↔ (선택) S3/CloudFront
  *프론트(Expo RN)는 스토어/개발 기기에서 실행하며, 서버에는 **API만 노출***
* **배포 방식:** GitLab Runner on EC2, Docker 컨테이너 실행
* **백엔드 API 엔드포인트 예:** `http://<PUBLIC_HOST>/api/...`
  *(`http://j13a607.p.ssafy.io/api/...` – 공용 배포 URL)*

---

## 1) 개발 도구·런타임 버전 및 설정

### 1.1 IDE & 언어/런타임

* **Backend IDE:** IntelliJ IDEA (권장 최신)
* **Java:** **JDK 17** (Gradle Toolchain 사용)
* **Spring Boot:** **3.5.5**
* **Gradle:** **Wrapper 사용(Yes)** – 레포 내 `gradlew`
* **Expo/React Native 앱:** Expo SDK **54**, React Native **0.81.4**, React **19.1.0**
* **TypeScript:** ~**5.9.2**

> (이 프로젝트는 웹 프런트 정적 배포가 아닌 **모바일 앱(Expo)** 을 사용합니다. Nginx는 **/api** 프록시 위주로만 설정합니다.)

### 1.2 웹서버 / WAS

* **Reverse Proxy:** `nginx:latest` (또는 `nginx:alpine`)
* **WAS:** Spring Boot 내장 Tomcat (포트 **8080**)

### 1.3 DB/스토리지/캐시

* **MySQL:** 8.0 (컨테이너 권장, 포트 **3306**)
* **Redis:** 7 (컨테이너 권장, 포트 **6379**, **로컬바인드/보안그룹 차단**)
* **Object Storage:**  **AWS S3** + **CloudFront**

  * S3 버킷: `fobank-dev-uploads`
  * CloudFront 배포: `d37pg7h42azxwz.cloudfront.net`

---

## 2) 빌드 시 사용되는 환경변수

> 실제 값은 **환경변수/CI 변수**로 주입하세요. 아래 키 이름만 고정합니다.

### 2.1 Backend (Spring Boot)
#### 2.1a `application.yml` 매핑 (민감정보 삭제형)

```yaml
spring:
  datasource:
    url: jdbc:mysql://${DB_HOST}:${DB_PORT}/${DB_NAME}?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
    username: ${DB_USER}
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
  data:
    redis:
      host: ${SPRING_DATA_REDIS_HOST}
      port: ${SPRING_DATA_REDIS_PORT:6379}

security:
  encryption:
    key: ${APP_ENCRYPTION_KEY}

jwt:
  private-key-path: ${JWT_PRIVATE_KEY_PATH}
  public-key-path: ${JWT_PUBLIC_KEY_PATH}
  access-token:
    expiration: ${JWT_ACCESS_MS:86400000}
  refresh-token:
    expiration: ${JWT_REFRESH_MS:604800000}

app:
  aws:
    region: ${AWS_REGION:ap-northeast-2}
    s3:
      bucket: ${S3_BUCKET_NAME:fobank-dev-uploads}
      publicPrefixes: ["banks/"]
      privatePrefix: "uploads/"
    cloudfront:
      domain: https://${CLOUDFRONT_DOMAIN}
    credentials:
      accessKeyId: ${AWS_ACCESS_KEY_ID}
      secretAccessKey: ${AWS_SECRET_ACCESS_KEY}

openapi:
  ssafy:
    base-url: ${SSAFY_BASE_URL}
    api-key: ${SSAFY_OPENAPI_KEY}

crawler:
  immigration:
    pages: 3
    delay-ms: 1200
    user-agent: ForBankBot/1.0 (+https://fobank.example)

solapi:
  api-key: ${SOLAPI_KEY}
  api-secret: ${SOLAPI_SECRET}
  from: ${SOLAPI_FROM}
```

### 2.2 Frontend (Expo RN)

Expo는 모바일 앱이므로 `.env`에 API 루트만 지정하여 **앱에서 서버 API 호출**:

```
EXPO_PUBLIC_API_BASE_URL=http://<PUBLIC_HOST>/api
```

> RN에서 `process.env.EXPO_PUBLIC_...` 형식 사용. 개발 중에는 터널/동일망 IP를 사용하세요.

---

## 3) 빌드 & 패키징 절차

### 3.1 Backend

```bash
# 1) 소스 클론
$ git clone https://lab.ssafy.com/s13-fintech-finance-sub1/S13P21A607
$ cd S13P21A607/backend
$ git checkout master

# 2) JDK 17 확인 후 빌드
$ chmod +x gradlew
$ ./gradlew clean build -x test
# 산출물: backend/build/libs/*.jar

# 3) Docker 이미지 빌드
$ docker build -t fobank-back:prod .
```

### 3.2 Frontend (Expo)

```bash
# 로컬 개발자 용
$ cd S13P21A607/frontend
$ npm i
$ npx expo start   # 또는 ios/android/web

# .env
EXPO_PUBLIC_API_BASE_URL=http://<PUBLIC_HOST>/api
```

---

## 4) 런타임(배포) 구성

### 4.1 현재 컨테이너(참고: 사용자 서버 기준)

```
- nginx (리버스 프록시)   :80
- fobank-app-dev (spring) :8080 (프록시 뒤)
- backend (spring)        :8080 (개별 테스트 용도)
- redis                   :6379
- mysql                   :3306
```

> 실제 운영은 **프록시 뒤의 백엔드 하나**만 활성 권장. 테스트 컨테이너(`backend`)는 종료/정리하세요.

### 4.2 Nginx 리버스 프록시 설정 예시

> `/etc/nginx/conf.d/fobank.conf`

```nginx
server {
    listen 80;
    server_name _;   # 퍼블릭 호스트 사용 시 도메인 지정 가능

    # 업로드 제한
    client_max_body_size 20m;

    # API 프록시
    location /api {
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_pass http://fobank-app-dev:8080;
    }

    # 헬스 경로 노출 (선택)
    location /actuator/health {
        proxy_pass http://fobank-app-dev:8080/actuator/health;
    }
}
```

### 4.3 Docker 실행 예시 (단일 노드)

```bash
# 네트워크 준비
$ docker network create fobank-net || true

# Redis / MySQL (필요시)
$ docker run -d --name redis --network fobank-net -p 6379:6379 redis:7
$ docker run -d --name mysql --network fobank-net -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=<MASKED> -e MYSQL_DATABASE=fobank mysql:8

# 백엔드 (개발 포트 18081 → 8080)
$ docker rm -f fobank-app-dev || true
$ docker run -d --name fobank-app-dev \
  --network fobank-net \
  -p 18081:8080 \
  -v /srv/fobank/backend/application.yml:/app/config/application.yml:ro \
  -v /srv/fobank/backend/keys:/app/keys:ro \
  -e SPRING_CONFIG_LOCATION=file:/app/config/application.yml \
  -e SPRING_PROFILES_ACTIVE=dev \
  fobank-back:dev

# 프록시
$ docker rm -f nginx || true
$ docker run -d --name nginx --network fobank-net -p 80:80 \
  -v /etc/nginx/conf.d:/etc/nginx/conf.d:ro \
  nginx:latest
```

### 4.4 배포 시 특이사항

* **CORS**: RN 앱 기기/웹(필요 시)에 맞춰 **`EXPO_PUBLIC_API_BASE_URL`** 과 서버의 CORS 허용 오리진을 일치
* **HTTP만 사용 시** 쿠키/보안 기능 제약. 가능하면 443/TLS 적용 권장
* **NAT/보안그룹**: DB/Redis는 **외부 차단**, 도커 네트워크 내부 통신만 허용
* **CloudFront/S3**는 **프론트가 직접 사용하지 않음**(현재). 운영에서 이미지/배너 등만 내부적으로 활용 가능

---

## 5) GitLab CI/CD


* **브랜치 전략**

  * `back/develop` 파이프라인: **build → deploy(dev)**, 원격 EC2에 SSH 접속하여 `fobank-back:dev` 빌드/실행
  * `master` 파이프라인: 운영 배포 시 동일 패턴으로 확장(현재 템플릿은 dev 중심)
* **원격 스크립트 주요 동작**

  * `/home/$USER/FoBank`에 레포 클론/업데이트
  * `fobank-net` 네트워크 생성(있으면 통과)
  * `backend/Dockerfile`로 **이미지 빌드**
  * `fobank-app-dev` 컨테이너를 8080로 기동하고, **호스트 18081**에 매핑
  * **헬스체크**: `http://127.0.0.1:18081/actuator/health` 또는 `/api/actuator/health` 에서 200/401 허용

> 운영 전환 시 `master` 전용 잡(`fobank-back:prod`, 포트 바인딩 제거 + 프록시 뒤 운용)으로 분리 권장.

---

## 6) 프로젝트 설정 파일 & 비밀 관리

* Backend

  * `src/main/resources/application.yml` → **환경변수 주입**을 전제로 PLACEHOLDER 구성
  * `/app/keys` (컨테이너 내부) : **RSA 키** 배치 (권한 600)
* Infra

  * `/etc/nginx/conf.d/fobank.conf`
  * `docker-compose.yml`
* 기타

  * `exec/db/*` (덤프/스키마) – 필요 시


---

## 7) 외부 서비스 사용 정리

### 7.1 SSAFY OpenAPI

* **Base URL:** `https://finopenapi.ssafy.io/ssafy/api/v1`
* **키:** `SSAFY_OPENAPI_KEY` (환경변수)

### 7.2 Solapi (SMS)

* **키:** `SOLAPI_KEY`, `SOLAPI_SECRET`, `SOLAPI_FROM` (환경변수)
* 서버에서 **직접 호출**

### 7.3 AWS S3/CloudFront (선택)

* **버킷:** `fobank-dev-uploads` (ap-northeast-2)
* **배포:** `d37pg7h42azxwz.cloudfront.net`
* 현재 프런트(Expo)는 직접 사용하지 않음. 서버 내부 정적 리소스/배너 용도 등으로 한정 권장

---


## 8) 의존성 요약

### Backend

* Core: `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `mysql-connector-j`
* Security/Validation: `spring-boot-starter-security`, `spring-boot-starter-validation`
* JWT: `io.jsonwebtoken:jjwt-* 0.11.5`
* Redis: `spring-boot-starter-data-redis`
* WebClient: `spring-boot-starter-webflux`
* Docs: `org.springdoc:springdoc-openapi-starter-webmvc-ui:2.7.0`
* S3: `software.amazon.awssdk:s3` (BOM 2.25.2)
* 크롤링: `org.jsoup:jsoup`, `commons-codec`
* Actuator, ZXing, Lombok, Devtools, Test 등

### Frontend

* **Expo 54**, **React Native 0.81.4**, **React 19.1.0**, **TypeScript ~5.9.2**
* 상태/통신: `@tanstack/react-query`, `axios`, `zustand`
* 네비/UX: `@react-navigation/*`, `expo-*` 패키지 일체

---
