# 예약 서비스 제품 요구사항 (PRD)

## 1. 제품 개요

웹과 모바일에서 예약 가능한 서비스·자원·시간대를 탐색하고 예약을 관리하는 반응형 예약 플랫폼을 만든다. 업종이 아직 정해지지 않았으므로 서비스 제공자, 지점, 공간·자원 등은 설정 가능한 일반 개념으로 설계한다. 결제는 초기 범위에서 선택 기능으로 두고, 결제수단 정보는 저장하지 않는다.

## 2. 목표와 기본 정책

- 고객이 예약 가능 여부를 확인하고 예약·변경·취소 상태를 확인할 수 있다.
- 관리자는 예약과 운영 데이터를 한 대시보드에서 확인하고 서비스와 예약을 관리할 수 있다.
- 동일 제공자/자원의 같은 시간에 중복 예약이 생기지 않도록 서버 권한의 원자적 검증을 적용한다.
- 예약 시간은 UTC로 저장하고 이용자 현지 시간대와 예약 시간대를 명확히 표시한다.
- 예약 상태 기본값: `pending`(확정 대기), `confirmed`(확정), `cancelled`(취소), `completed`(완료), `no_show`(미방문). 허용 전이는 구현 시 정책으로 제한하고 상태 변경 이력을 보존한다.
- 취소·변경 가능 기한과 확정 방식은 관리자 설정값으로 제공한다. 기본 정책은 예약 전 확정, 시작 24시간 전까지 고객 취소 허용으로 두되 운영자가 수정할 수 있게 한다.

## 3. 사이트 메뉴 및 화면 파일

`index.html`은 루트의 진입점이다. 아래의 나머지 페이지 HTML은 모두 `html/`에 둔다. 파일명은 제안이며 실제 구현 시 이 디렉터리 배치를 유지한다.

### 공개/회원 메뉴

| 메뉴 | 화면 파일 | 주요 내용 |
| --- | --- | --- |
| 홈 | `/index.html` | 서비스 소개, 추천 서비스, 예약 시작 CTA, 로그인 상태에 따른 이동 |
| 서비스 찾기 | `/html/services.html` | 서비스 검색·카테고리 필터·정렬·서비스 카드 |
| 서비스 상세/예약 | `/html/service-detail.html` | 제공자·지점·가격·소요시간·정책, 날짜/시간 선택 및 예약 확인 |
| 로그인 | `/html/login.html` | 이메일 로그인, 비밀번호 재설정 진입 |
| 회원가입 | `/html/signup.html` | 이메일 가입, 약관/개인정보 동의 |
| 비밀번호 재설정 | `/html/password-reset.html` | 재설정 이메일 요청 및 결과 안내 |
| 내 예약 | `/html/my-bookings.html` | 예정/과거 예약, 상태·상세·취소/변경 가능 여부 |
| 예약 상세 | `/html/booking-detail.html` | 예약 정보, 정책, 취소/변경 이력 및 액션 |
| 내 프로필 | `/html/profile.html` | 이름·연락처·시간대·계정 관리 |
| 개인정보/약관 | `/html/policies.html` | 개인정보 처리 안내, 서비스 약관, 취소 정책 |

### 관리자 메뉴

관리자 경로는 로그인과 권한 검증을 거친다. 화면을 숨기는 것만으로 권한을 보호하지 말고 서버/DB 규칙에서도 검증한다.

| 메뉴 | 화면 파일 | 주요 내용 |
| --- | --- | --- |
| 대시보드 | `/html/admin-dashboard.html` | 예약·매출·취소 KPI, 오늘 일정, 추이, 알림 |
| 관리자 로그인 | `/html/admin-login.html` | Firebase Authentication 인증 후 `admin: true` custom claim 확인 |
| 예약 관리 | `/html/admin-bookings.html` | 검색·기간/상태 필터, 상세 확인, 확정·취소·완료 처리 |
| 서비스 관리 | `/html/admin-services.html` | 서비스 생성·수정·노출 상태·가격·소요시간 |
| 제공자/자원 관리 | `/html/admin-resources.html` | 제공자·지점·공간·자원과 서비스 연결 |
| 운영 시간/휴무 | `/html/admin-schedule.html` | 영업시간, 휴무일, 예약 간격, 사전 예약 한도 |
| 고객 관리 | `/html/admin-customers.html` | 고객 조회, 예약 이력, 운영 메모(민감정보 최소화) |
| 설정 | `/html/admin-settings.html` | 취소/확정 정책, 통화, 시간대, 알림 설정, 관리자 계정 안내 |

관리자 메뉴는 `/html/admin-dashboard.html` 안에서 화면을 전환하는 반응형 콘솔로 구현하며, 위의 개별 관리자 HTML 경로는 해당 콘솔의 화면으로 이동하는 진입 경로로 제공한다. 실제 데이터 조회 전에 Firebase Authentication의 `admin: true` custom claim을 확인하고, Realtime Database Rules에서도 같은 권한을 강제한다.

## 4. 주요 흐름

### 회원 예약 흐름

1. 홈 또는 서비스 찾기에서 서비스를 검색하고 상세를 확인한다.
2. 서비스·제공자/자원·날짜를 선택하고 실시간 가능 시간대를 조회한다.
3. 로그인 또는 회원가입을 진행한다. 비회원 예약은 초기 버전에서 제외한다.
4. 연락처와 요청사항을 확인하고 예약을 제출한다.
5. 신뢰 가능한 서버 경로가 권한·입력값·영업시간·취소 정책을 검증하고 시간대 충돌을 원자적으로 확인한 뒤 예약을 기록한다.
6. 예약 결과와 상태를 보여주고, 알림 채널이 설정되어 있으면 확인 안내를 보낸다.
7. 내 예약에서 예약 상세를 열어 허용된 기한 내 취소 또는 변경한다. 변경은 기존 시간과 신규 시간을 일관성 있게 갱신하고 이력을 남긴다.

### 관리자 운영 흐름

1. 관리자가 인증하고 신뢰된 관리자 역할을 확인받는다.
2. 대시보드에서 오늘 예약, 대기 예약, 취소, 기간별 운영 지표와 주의 항목을 확인한다.
3. 예약 관리에서 검색·필터 후 예약을 확정/취소/완료 처리하고 사유를 기록한다.
4. 서비스, 제공자/자원, 영업시간과 휴무를 설정해 고객에게 노출되는 시간대를 관리한다.
5. 운영 정책 변경은 신규 예약부터 적용 범위를 명확히 하고, 예약 이력과 관리자 작업 이력을 남긴다.

## 5. 데이터 모델 (Firebase Realtime Database)

Realtime Database는 관계형 테이블 대신 JSON 트리를 사용한다. 다음은 최소 6개 논리 엔티티(요구 최소 4개)이며, 조회를 위해 사용자 ID나 날짜별 보조 인덱스를 중복 저장할 수 있다. 중복 데이터의 갱신은 서버 경로에서 일관되게 처리한다.

| 엔티티/경로 | 주요 필드 | 용도 및 규칙 |
| --- | --- | --- |
| `users/{uid}` | `displayName`, `email`, `phone`, `timezone`, `createdAt`, `updatedAt`, `status` | Firebase Auth UID를 키로 사용. 역할은 일반 사용자 데이터에서 직접 수정 불가; 신뢰 경로의 custom claims 또는 보호된 관리자 데이터 사용. |
| `services/{serviceId}` | `name`, `description`, `categoryId`, `durationMinutes`, `priceMinor`, `currency`, `active`, `resourceIds`, `createdAt`, `updatedAt` | 예약 가능한 상품/서비스. 금액은 최소 통화 단위 정수로 저장. |
| `resources/{resourceId}` | `name`, `type`, `locationId`, `serviceIds`, `active`, `timezone` | 제공자·지점·공간·장비 등 예약 대상. 서비스 연결은 ID 배열/인덱스로 관리. |
| `availability/{resourceId}/{dateKey}/{slotKey}` | `startAt`, `endAt`, `status`, `bookingId`, `updatedAt` | 가용 슬롯 및 잠금/점유 인덱스. 날짜 키는 해당 자원 시간대 기준. 최종 충돌 검사는 trusted server transaction으로 처리. |
| `bookings/{bookingId}` | `uid`, `serviceId`, `resourceId`, `startAt`, `endAt`, `timezone`, `status`, `priceMinor`, `currency`, `customerSnapshot`, `notes`, `createdAt`, `updatedAt`, `cancelReason` | 예약의 기준 레코드. 고객 snapshot은 예약 당시 연락처 표시 목적의 최소 정보만 담는다. 결제 인증정보 금지. |
| `bookingByUser/{uid}/{bookingId}` 및 `bookingByDate/{dateKey}/{bookingId}` | `bookingId`, `startAt`, `status`, `resourceId` | 내 예약/관리자 날짜별 목록의 조회 인덱스. 기준 예약과 원자적 다중 경로 갱신. |
| `bookingEvents/{bookingId}/{eventId}` | `fromStatus`, `toStatus`, `actorUid`, `reason`, `createdAt` | 취소·변경·관리자 처리 감사 이력. append-only 규칙을 적용. |
| `settings/booking` | `cancellationCutoffHours`, `confirmationMode`, `advanceBookingDays`, `currency`, `defaultTimezone` | 운영 정책. 관리자만 수정 가능하고 서버 경로에서 유효값을 검증. |

회원가입 시 `users/{uid}`에 `displayName`, `email`, `timezone`, `status`, `termsAcceptedAt`, `createdAt`, `updatedAt`를 저장한다. 비밀번호는 Firebase Authentication에서만 관리하고 Realtime Database에 저장하지 않는다.

### 인덱스/보안 요구

- 필요한 `.indexOn` 예: `bookings`: `uid`, `startAt`, `status`, `resourceId`; `services`: `active`, `categoryId`.
- 사용자는 자신의 프로필과 예약 목록만 읽을 수 있고, 자신의 예약 생성은 검증된 서버 경로를 사용한다.
- 관리자는 역할 검증 후 운영 데이터에 접근한다. 클라이언트가 관리자 여부를 스스로 설정할 수 없어야 한다.
- 기본 거부 규칙, 입력 필드/타입/상태 검증, 예약 소유권 및 읽기 범위 제한을 적용한다.
- 실제 `database.rules.json`과 `firebase.json`을 만들고 Emulator Suite에서 규칙과 충돌 예약을 검증한다. 관리자 SDK 키는 서버 환경변수/비밀 저장소에만 둔다.

## 6. 관리자 대시보드 상세 항목

- 기간 선택: 오늘, 최근 7일, 최근 30일, 사용자 지정. 화면의 시간대와 통화 표시.
- KPI 카드: 전체 예약 수, 확정 예약 수, 확정 대기 수, 취소 수/취소율, 완료 수, 미방문 수, 총 예약 금액(결제 연동 전에는 예약 금액 합계로 표기).
- 예약 추이: 일별 예약 건수와 취소 건수 그래프.
- 매출/예약 금액 추이: 기간별 예약 금액 합계. 실제 수납액과 혼동되지 않도록 결제 연동 전에는 예상/예약 금액임을 표시.
- 오늘 일정: 시작 시간, 서비스, 고객명, 제공자/자원, 상태, 예약 상세 바로가기.
- 운영 알림: 확정 대기 예약, 임박 예약, 오늘 휴무/운영 공백, 최근 취소, 설정 미완료 항목.
- 인기 서비스: 예약 건수 및 예약 금액 기준 상위 서비스.
- 필터/상태: 기간, 지점/자원, 서비스, 예약 상태 필터. 필터가 모든 카드·표·그래프에 일관 적용.
- 각 위젯은 로딩·오류·데이터 없음 상태를 보여주며, 작은 화면에서는 카드와 표가 읽기 쉽게 재배치된다.

## 7. 반응형 및 접근성 요구

- 모바일 우선으로 구현하고 휴대폰, 태블릿, 데스크톱에서 가로 스크롤 없이 동작한다.
- 모바일 내비게이션과 관리자 메뉴는 키보드와 터치 모두 사용할 수 있다.
- 날짜/시간 선택, 폼 오류, 예약 결과를 텍스트로 명확히 전달하고 포커스 상태를 제공한다.
- HTML은 루트의 `index.html`, 그 외 HTML은 `html/`, CSS는 `css/`, JavaScript는 `js/`에 둔다.

## 8. 구현·Firebase·GitHub·Vercel 진행 순서

1. 요구사항과 화면 흐름을 확정하고 화면/공통 스타일/로직을 구현한다. Firebase 없이도 검토 가능한 초기 화면 상태를 준비한다.
2. Firebase 프로젝트에서 Authentication과 Realtime Database를 활성화하고 개발/운영 환경을 구분한다.
3. Firebase Authentication에서 이메일/비밀번호 제공자를 활성화하고 웹 앱 설정을 `js/firebase-config.js`에 입력한다. 웹 설정은 브라우저 공개값이며 보안 경계가 아니므로 Authentication 도메인 제한과 Database Rules를 함께 설정한다.
4. `firebase.json`, `database.rules.json`, 필요한 인덱스와 예시 스키마를 준비한다. `.env.example`에는 변수명만 기록하고 실제 비밀값은 커밋하지 않는다.
5. Auth, 데이터 읽기/쓰기, 예약 생성·변경·취소 서버 경로를 연결한다. 동시 요청에서 중복 예약이 생기지 않도록 트랜잭션/원자적 업데이트를 구현한다.
6. Emulator Suite 및 개발 Firebase 환경에서 회원/관리자 권한, 규칙, 예약 충돌, 취소 정책을 확인한다. 연동이 정상이고 보안 규칙 검증이 끝나기 전에는 GitHub 업로드를 진행하지 않는다.
7. `.gitignore`를 확인하고 소스코드와 문서만 GitHub 저장소에 커밋·푸시한다. Firebase 서비스 계정 키와 실환경 `.env`는 제외한다.
8. Vercel에서 GitHub 저장소를 연결하고 필요한 공개 Firebase 웹 설정 변수를 등록한다. 서버 함수가 필요한 경우 서버 전용 변수는 Vercel의 비밀 환경 변수로 등록한다.
9. Vercel 미리보기 배포에서 경로, 반응형 화면, 인증, DB 읽기/쓰기, 예약 충돌 처리를 확인한 뒤 운영 도메인과 Firebase 허용 도메인을 설정하고 배포한다.

## 9. 초기 완료 기준

- 제안된 주요 고객 및 관리자 화면과 메뉴 구조가 동작한다.
- 모바일/태블릿/데스크톱에서 콘텐츠와 예약 흐름을 사용할 수 있다.
- Firebase Authentication과 Realtime Database가 연결되고 보안 규칙이 권한을 강제한다.
- 같은 자원/시간의 동시 예약 시 하나만 성공하고 다른 요청은 명확한 안내를 받는다.
- 예약 생성·변경·취소와 관리자 상태 변경이 기준 데이터 및 인덱스/이력에 일관되게 남는다.
- `.env.example`, `.gitignore`, Firebase 설정/규칙 파일과 배포 안내가 준비되고 GitHub에서 Vercel로 배포할 수 있다.
