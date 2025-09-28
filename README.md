# 🐤 FoBacnk — 외국인 맞춤형 금융 서비스

> 카드 결제, 계좌 송금 등 다양한 금융 서비스를 한번에!
> 외국인 대상 중요 공지도 확인해보세요

**FoBank** 는 한국에 거주하는 외국인을 대상으로 하는 서비스로, 다양한 금융 서비스를 한번에 사용할 수 있습니다.
기존 서비스와 달리, 외국인 대상 카드/계좌 상품을 추천하고 필수로 알아야 하는 정부 공지를 제공합니다.


- 📝 [노션](https://nutritious-silk-3f4.notion.site/25b82ad76a0e808991eaf28ccb3fe5f5?source=copy_link)
- 🎨 [피그마](https://www.figma.com/files/team/1544231502647030643/all-projects?fuid=1525003154138309164)

---
## ERD
![alt text](<ForBank (2) (1).png>)


## 시스템 아키텍처
![alt text](fobank아키텍처최종.png)

---
## 기획 배경
- 외국인 거주자 증가에도 다수의 은행/앱을 오가며 **잔액·거래 조회가 번거로움**  
- 한국어 위주 UX, 복잡한 용어/절차로 **이체·카드 관리 진입 장벽** 높음  
- 카드 혜택·전월실적 구조가 복잡해 **본인에게 맞는 카드 선택이 어려움**  
- 환율 변동/생활 행정(비자·세금) 정보를 **한 곳에서 보기 어려움**  

➡ 외국인 맥락에 특화된 **통합 홈형 은행 앱** 필요


## 🎯 핵심 기능

1. 멀티뱅킹 통합 홈
- Total Balance(총잔액)
- 연결 계좌별 잔액/거래 내역
- 카드 목록

2. 계좌 관리 & 간편 송금
- 내 계좌 거래 내역 목록/상세
- 간편 송금

3. 카드 관리 & QR 결제
- 내 카드 결제 내역 목록/상세
- 간편 결제

4. 외국인 맞춤 카드 추천  & 계좌 추천
- 혜택, 금리 필터링을 통한 추천
- 상세 내용 확인 가능
- 관련 정보 은행/카드사 사이트로 바로 이동 가능

5. Notice(정부/생활 공지)
- 비자·세금·의료 등 외국인 대상 중요 공지 제공
- 첨부파일 다운로드 가능
- 해당 공지가 뜬 사이트로 바로 이동 가능

---

## 🛠 기술 스택

### Backend

* **Java 17**, **Spring Boot 3.5.5**
* JPA + **MySQL 8.0**
* **Redis** (JWT 블랙리스트)
* **JWT**
* AWS S3 , AWS CloudFront(이미지 저장, 캐싱 및 엣지 서버)
* **Docker**, GitLab Runner CI/CD

**개발 환경**

* IDE: **IntelliJ IDEA 2025.1.3**
* Gradle Wrapper 사용

**주요 의존성 (build.gradle)**:

```gradle
plugins {
	id 'java'
	id 'org.springframework.boot' version '3.5.5'
	id 'io.spring.dependency-management' version '1.1.7'
}

group = 'com.fobank'
version = '0.0.1-SNAPSHOT'
description = 'Demo project for Spring Boot'

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(17)
	}
}

configurations {
	compileOnly {
		extendsFrom annotationProcessor
	}
}

repositories {
	mavenCentral()
}

dependencies {
	// --- Core: API & DB ---
	implementation 'org.springframework.boot:spring-boot-starter-data-jpa'     // JPA
	implementation 'org.springframework.boot:spring-boot-starter-web'          // REST API 서버
	runtimeOnly 'com.mysql:mysql-connector-j'                                  // MySQL 드라이버

	// --- Security & Validation ---
	implementation 'org.springframework.boot:spring-boot-starter-security'     // Spring Security
	implementation 'org.springframework.boot:spring-boot-starter-validation'   // 요청값 검증

	// --- JWT (Token 기반 인증) ---
	implementation 'io.jsonwebtoken:jjwt-api:0.11.5'   // JWT API
	runtimeOnly 'io.jsonwebtoken:jjwt-impl:0.11.5'     // JWT 구현체
	runtimeOnly 'io.jsonwebtoken:jjwt-jackson:0.11.5'  // JSON 직렬화/역직렬화 지원

	// --- AWS S3 (파일 업로드) ---
	implementation platform("software.amazon.awssdk:bom:2.25.2") // AWS SDK 버전 BOM
	implementation "software.amazon.awssdk:s3"                   // S3 클라이언트

	// --- API 문서 (Swagger) ---
	implementation 'org.springdoc:springdoc-openapi-starter-webmvc-ui:2.7.0'

	// --- Development Tools ---
	compileOnly 'org.projectlombok:lombok'                        // Lombok (코드 단축)
	annotationProcessor 'org.projectlombok:lombok'
	developmentOnly 'org.springframework.boot:spring-boot-devtools' // 자동 리빌드/핫스왑

	// --- 크롤링 ---
	implementation 'org.jsoup:jsoup:1.18.1'              // HTML 파싱/정제
	implementation 'commons-codec:commons-codec:1.16.0'   // SHA-256

	// --- Test ---
	testImplementation 'org.springframework.boot:spring-boot-starter-test'
	testImplementation 'org.springframework.security:spring-security-test'
	testRuntimeOnly 'org.junit.platform:junit-platform-launcher'

	// --- Redis ---
	implementation 'org.springframework.boot:spring-boot-starter-data-redis'

    // --- WebClient 사용을 위한 WebFlux ---
    implementation 'org.springframework.boot:spring-boot-starter-webflux'

	// sms 인증
	implementation 'com.solapi:sdk:1.0.3'

	implementation 'org.springframework.boot:spring-boot-starter-actuator'

    // QR 코드 생성을 위한 ZXing 라이브러리
    implementation 'com.google.zxing:core:3.5.3'
    implementation 'com.google.zxing:javase:3.5.3'
}

tasks.named('test') {
	useJUnitPlatform()
}

```

### Frontend

* **React 19 + TypeScript 5.8**, **Vite 7**
* 상태/데이터: **@tanstack/react-query**, **zustand**
* 통신: **axios**
* UI: **TailwindCSS 4**, **@headlessui/react**, **lucide-react**

**개발 환경**

* IDE: **VS Code**

**주요 의존성 (package.json 요약)**:

```json

```

---

## 🧱 아키텍처 & 인프라

* **Reverse Proxy:** Nginx (`duckon-proxy`)
* **Prod 컨테이너 예시**

  * `duckon-front:prod` → Nginx 정적서버
  * `duckonback:prod`  → Spring Boot
  * `mysql:8.0`        → 3307(host)→3306(container)
  * `mongo:latest`     → 27017
  * `redis:7-alpine`   → prod(6379, localhost 바인드)
* **Dev 컨테이너 예시**

  * `duckon-front:latest` (8081→80)
  * `duckonback:latest`  (8080→8080)
  * `duckon-translate:latest` (8089) *— 운영 비활성 권장(메모리)*

> 배포는 **GitLab Runner**로 자동화. 빌드된 이미지를 원격 EC2에서 컨테이너로 기동합니다.

---

## 🔐 환경 변수 (요약)

*Backend (예시)*

```
spring:
 datasource:
   url: jdbc:mysql://mysql:****/fobank?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
   username: *******
   password: *******
 jpa:
   hibernate:
     time_zone: Asia/Seoul
     ddl-auto: update
   show-sql: true
   properties:
     hibernate:
       format_sql: true
 jackson: 
     time-zone: Asia/Seoul
 data:
   redis:
     host: redis
     port: ****




# 암호화
security:
 encryption:
   key: "***********************************"




# JWT 설정 추가
jwt:
 private-key-path: "file:/app/keys/*******.pem"
 public-key-path: "file:/app/keys/*******.pem"
 access-token:
   expiration: 1800000  # 30분 (밀리초)
 refresh-token:
   expiration: 604800000  # 7일 (밀리초)




app:
 aws:
   region: ap-northeast-2
   s3:
     bucket: fobank-dev-uploads
     publicPrefixes: ["banks/"]
     privatePrefix: "uploads/"
   cloudfront:
     domain: https://**************.cloudfront.net/
   credentials:
     accessKeyId: '**************'
     secretAccessKey: '****************************'
openapi:
 ssafy:
   base-url: https://finopenapi.ssafy.io/ssafy/api/v1
   api-key: ******************************************
crawler:
 immigration:
   pages: 3
   delay-ms: 1200
   user-agent: ForBankBot/1.0 (+https://fobank.example)




# sms 인증
solapi:
 api-key: '**************'
 api-secret: '****************************'
 from: 01000000000

```

*Frontend (Vite)*

```
```


---

## 🚀 로컬/서버 실행 (요약)

> 실제 배포는 GitLab Runner로 자동화. 아래는 단일 노드 예시입니다.

```bash
# 공용 네트워크
docker network create duckon-net || true

# Front/Back
docker run -d --name duckon-front-prod --network duckon-net duckon-front:prod
docker run -d --name duckon-app-prod   --network duckon-net duckonback:prod

# DB/스토리지
docker run -d --name mysql-prod  -p 3307:3306 --network duckon-net \
  -e MYSQL_ROOT_PASSWORD=*** -e MYSQL_DATABASE=duckon mysql:8.0
docker run -d --name duckon-mongo -p 27017:27017 --network duckon-net mongo:latest
docker run -d --name redis-prod   -p 127.0.0.1:6379:6379 --network duckon-net redis:7-alpine

# 프록시
docker run -d --name duckon-proxy -p 80:80 -p 443:443 --network duckon-net nginx:alpine
```

Nginx 리버스 프록시(요지):

```nginx
location /      { proxy_pass http://duckon-front-prod:80; }
location /api   { proxy_pass http://duckon-app-prod:8080; }
location /ws-chat {
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_pass http://duckon-app-prod:8080;
}
```

---

## 👥 팀 구성

| 이름  | 역할 | 주요 담당                                           |
| --- | -- | ----------------------------------------------- |
| 김도현 | LEADER, FE | 화면 설계, 자산(주계좌, 별칭, 거래내역, 자산목록), 추천(계좌, 카드), 공지사항 |
| 김윤정 | FE, BE | ERD 설계, JWT 인증/인가, 유저 API 설계 및 구현, 화면 설계, 유저(회원가입, 로그인, 마이페이지) 화면 구현 |
| 권주현 | FE | 화면 설계, 송금(은행 선택, 계좌번호 입력), 결제(QR, 카드 선택) 화면 구현|
| 전가배 | BE, INFRA | ERD 설계, 계좌 관련 API 설계 및 구현, 백엔드 인프라 구성    |
| 김예진 | BE, INFRA  | ERD 설계, 공지 관련 API 설계 및 구현, CI/CD     |
| 문준범| BE | ERD 설계, 카드 관련 API 설계 및 구현 |


---

## 📝 라이선스/3rd-party

Spring Boot, MySQL/Redis Docker, AWS SDK v2, springdoc, jwt, lingua, Caffeine
