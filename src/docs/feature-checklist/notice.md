# 🔔 Notice 모듈

- 시스템에서 발생하는 알림 관리
- 시스템 공지는 로그인한 사용자만 구독 가능
- 사용자별 알림 생성 및 조회
- 알림 읽음 및 삭제 관리
- 알림 확인 사용자 수 집계
- GraphQL Subscriptions를 활용한 실시간 알림 전달

<br/><br/>

## 구현 기능

### ➕ 알림 생성 (`createNotice`)

- ✅ 알림 제목 생성
- ✅ 알림 내용 작성
- ✅ 알림 유형 설정
- ⬜ 알림을 받을 사용자 지정
- ✅ 알림 생성 시간 기록
- ⬜ 사용자별 확인 기록 생성 (`NoticeConfirmation`)
- ⬜ 알림 확인 사용자 수 집계 (확인했어요 버튼)
- ✅ 알림 생성 완료

### 📋 알림 목록 조회 (`getNotices`) (시스템 + 특정 그룹)

- ✅ 로그인 사용자 확인
- ✅ 시스템 알림 + 특정 그룹 알림 통합 조회
- ✅ 그룹 멤버 여부 확인
- ✅ 시스템 알림 우선 정렬 (SYSTEM → GROUP)
- ✅ 알림 유형별 우선순위 정렬
- ✅ 생성일 기준 최신순 정렬 (createdAt DESC)
- ⬜ 최신순 / 오래된순 정렬 옵션
- ⬜ 사용자별 읽음 상태 조회 (`isRead`)
- ⬜ 사용자별 확인 상태 조회 (`isConfirmed`)
- ⬜ 읽음 / 읽지 않음 상태별 필터링
- ⬜ 페이지네이션

### 📄 알림 상세 조회 (`getNotice`)

- ✅ 알림 존재 여부 확인
- ✅ 알림 소유자 여부 확인
- ✅ 알림 기본 정보 조회
- ✅ 알림 유형 조회
- ⬜ 사용자별 읽음 상태 조회
- ⬜ 사용자별 확인 상태 조회
- ⬜ 알림 확인 사용자 수 조회

### 📝 알림 수정 (`updateNotice`)

- ✅ 알림 존재 여부 확인
- ✅ 알림 작성자 여부 확인
- ✅ 알림 수정 권한 확인
- ✅ 알림 제목 수정
- ✅ 알림 상세 내용 수정
- ✅ 알림 유형 수정
- ✅ 수정된 알림 정보 반환

### 🗑️ 알림 삭제 (`deleteNotice`)

- ✅ 알림 존재 여부 확인
- ✅ 알림 소유자 여부 확인
- ✅ 알림 삭제 (`deletedAt`)
- ✅ 알림 삭제 취소 (`restore()`)

<br/><br/>

## 구현기능 / [ NOTICE_CONFIRMATION] 사용자별 확인기록

### 🔴 알림 읽음 처리 (`readNotice`)

- ⬜ 알림 존재 여부 확인
- ⬜ 알림 소유자 여부 확인
- ⬜ 기존 읽음 상태 확인
- ⬜ 읽음 상태 변경 (`isRead = true`)
- ⬜ 읽음 처리 시간 기록 (`readAt`)

### 🔴 전체 알림 읽음 처리 (`readAllNotices`)

- ⬜ 로그인 사용자 확인
- ⬜ 사용자별 읽지 않은 알림 조회
- ⬜ 전체 알림 읽음 처리
- ⬜ 읽음 처리 시간 기록 (`readAt`)

### 👥 알림 확인 처리 (`confirmNotice`)

- ⬜ 알림 존재 여부 확인
- ⬜ 로그인 사용자 확인
- ⬜ 사용자별 확인 기록 조회
- ⬜ 확인 기록 생성 또는 업데이트
- ⬜ 확인 상태 변경 (`isConfirmed = true`)
- ⬜ 확인 시간 기록 (`confirmedAt`)
- ⬜ 중복 확인 방지

### 🔴 읽지 않은 알림 개수 조회 (`getUnreadNoticeCount`)

- ⬜ 로그인 사용자 확인
- ⬜ 사용자별 알림 조회
- ⬜ 읽지 않은 알림만 조회 (`isRead = false`)
- ⬜ 읽지 않은 알림 개수 반환

### 👥 알림 확인 사용자 수 집계 (`getConfirmationCount`)

- ⬜ 알림 존재 여부 확인
- ⬜ 알림별 확인 기록 조회
- ⬜ 확인한 사용자 수 집계
- ⬜ 확인한 사용자 수 반환
- ⬜ 실시간 확인 사용자 수 동기화

<br/><br/>

### 메서드별 역할

| 메서드                   | 역할                                     |
| ------------------------ | ---------------------------------------- |
| `readNotice()`           | 특정 알림을 읽음 처리                    |
| `readAllNotices()`       | 로그인 사용자의 전체 알림 읽음 처리      |
| `confirmNotice()`        | 특정 알림의 확인 상태 변경               |
| `getUnreadNoticeCount()` | 로그인 사용자의 읽지 않은 알림 개수 조회 |
| `getConfirmationCount()` | 특정 알림을 확인한 사용자 수 집계        |

<br/><br/>

## 👥 사용자별 알림 확인 기록 (`NOTICE_CONFIRMATION`)

### Entity: `NoticeConfirmation`

- ✅ Notice와 User 관계 설정
- ⬜ 사용자별 알림 확인 기록 생성
- ⬜ 읽음 상태 기본값 설정 (`isRead = false`)
- ⬜ 읽음 처리 시간 기록 (`readAt`)
- ⬜ 사용자별 확인 여부 관리 (`isConfirmed`)
- ⬜ 확인 상태 기본값 설정 (`isConfirmed = false`)
- ⬜ 알림 확인 시간 기록 (`confirmedAt`)
- ⬜ 확인 기록 생성 시간 기록 (`createdAt`)
- ⬜ 확인 기록 수정 시간 기록 (`updatedAt`)
- ✅ 동일 사용자 중복 확인 방지 (Unique)
- ⬜ Notice 삭제 시 확인 기록 처리
- ⬜ User 삭제 시 확인 기록 처리
- ⬜ 사용자별 확인 기록 조회
- ⬜ 알림별 확인 사용자 수 집계

### Entity 필드 구조

| 필드        | 타입                   | 설명           |
| ----------- | ---------------------- | -------------- |
| id          | PrimaryGeneratedColumn | 확인 기록 ID   |
| notice      | ManyToOne              | Notice 관계    |
| user        | ManyToOne              | User 관계      |
| isRead      | boolean                | 읽음 여부      |
| readAt      | Date                   | 읽음 처리 시간 |
| isConfirmed | boolean                | 확인 여부      |
| confirmedAt | Date                   | 확인 시간      |
| createdAt   | Date                   | 생성 시간      |
| updatedAt   | Date                   | 수정 시간      |

### Unique 제약조건

- `noticeId + userId`
- 동일한 사용자가 동일한 알림에 중복 확인 기록을 생성하지 못하도록 설정

### Entity 관계 구조

```text
User
 └── NoticeConfirmation
        ├── notice
        ├── isRead
        ├── readAt
        ├── isConfirmed
        └── confirmedAt

Notice
 └── NoticeConfirmation
        ├── user
        ├── isRead
        ├── readAt
        ├── isConfirmed
        └── confirmedAt
```

<br/><br/>

## 🔔 알림 유형

### 알림 종류 (`NoticeType`)

- `SYSTEM` : 시스템 공지 및 안내
- `GROUP` : 그룹 관련 알림
- `TODO` : 할 일 관련 알림
- `ASSIGNEE` : 담당자 지정 및 변경 알림

### 알림 읽음 상태

- `isRead = false` : 읽지 않음
- `isRead = true` : 읽음

### 알림 확인 상태

- `isConfirmed = false` : 확인하지 않음
- `isConfirmed = true` : 확인 완료

<br/><br/>

## 📡 실시간 알림 동기화 (GraphQL Subscriptions)

- GraphQL Subscriptions를 활용한 실시간 알림 전달
- 알림 생성 시 해당 사용자에게 실시간 이벤트 전달
- 사용자별 이벤트 분리
- 별도의 새로고침 없이 알림 목록 동기화
- 읽지 않은 알림 개수 실시간 동기화
- 알림 확인 사용자 수 실시간 동기화

### 📡 실시간 알림 구독 (`noticeCreated`)

- ✅ GraphQL Subscription 설정
- ✅ 알림 생성 이벤트 발행 (PubSub)
- ⬜ 사용자 ID 기반 이벤트 구독
- ⬜ 로그인 사용자만 구독 가능
- ⬜ 사용자별 이벤트 필터링
- ⬜ 다른 사용자의 알림 수신 차단
- ⬜ 연결 종료 및 구독 해제 처리

### 🔄 알림 이벤트 종류 (`NoticeEventType`)

- ⬜ 알림 생성 (`CREATED`)
- ⬜ 알림 읽음 (`READ`)
- ⬜ 전체 알림 읽음 (`READ_ALL`)
- ⬜ 알림 확인 (`CONFIRMED`)
- ⬜ 알림 삭제 (`DELETED`)

### 🔐 Subscription 권한

- ⬜ 로그인 사용자만 구독 가능
- ⬜ 본인의 알림만 구독 가능
- ⬜ 사용자별 이벤트 접근 제한
- ⬜ 다른 사용자의 알림 구독 차단
- ⬜ 로그아웃 및 토큰 만료 시 접근 제한

### 🧪 Subscription 테스트

- ⬜ 로그인 사용자 구독 성공
- ⬜ 비로그인 사용자 구독 차단
- ⬜ 다른 사용자 알림 수신 차단
- ⬜ 알림 생성 이벤트 수신
- ⬜ 알림 읽음 이벤트 수신
- ⬜ 전체 읽음 이벤트 수신
- ⬜ 알림 확인 이벤트 수신
- ⬜ 알림 삭제 이벤트 수신
- ⬜ 구독 연결 종료 테스트

<br/><br/>

## Notice 권한

### USER

- ⬜ 본인의 알림 조회
- ⬜ 본인의 알림 읽음 처리
- ⬜ 본인의 전체 알림 읽음 처리
- ⬜ 본인의 알림 확인 처리
- ⬜ 본인의 알림 삭제
- ⬜ 본인의 알림 실시간 구독

### ADMIN

- ⬜ 시스템 공지 생성
- ⬜ 전체 사용자 대상 알림 발송
- ⬜ 시스템 알림 관리
- ⬜ 알림 확인 사용자 수 조회

<br/><br/>

## 추후 구현

### 📢 시스템 공지

- ⬜ 전체 사용자 대상 공지 생성
- ⬜ 공지 대상 사용자 지정
- ⬜ 공지 발송
- ⬜ 공지 예약 발송
- ⬜ 공지 발송 이력 관리

### 👥 그룹 알림

- ⬜ 그룹 초대 알림
- ⬜ 그룹 가입 승인 및 거절 알림
- ⬜ 그룹 멤버 가입 및 탈퇴 알림
- ⬜ 그룹 멤버 강퇴 알림
- ⬜ 그룹 권한 변경 알림

### 📝 Todo 알림

- ⬜ Todo 담당자 지정 알림
- ⬜ Todo 담당자 변경 알림
- ⬜ Todo 마감일 임박 알림
- ⬜ Todo 마감일 초과 알림
- ⬜ Todo 상태 변경 알림
- ⬜ Todo 댓글 알림
- ⬜ Todo 멘션 알림

### ⚙️ 알림 설정

- ⬜ 알림 수신 여부 설정
- ⬜ 알림 유형별 수신 설정
- ⬜ 그룹별 알림 설정
- ⬜ 실시간 알림 설정

<br/><br/>

## 테스트

### Unit Test

- ⬜ Notice Service
- ⬜ Notice Resolver
- ⬜ NoticeConfirmation Service
- ⬜ NoticeConfirmation Entity 관계 테스트

### E2E Test

- ⬜ 알림 생성
- ⬜ 알림 목록 조회
- ⬜ 알림 상세 조회
- ⬜ 읽지 않은 알림 개수 조회
- ⬜ 알림 읽음 처리
- ⬜ 전체 알림 읽음 처리
- ⬜ 알림 확인 처리
- ⬜ 알림 확인 사용자 수 조회
- ⬜ 알림 삭제
- ⬜ 알림 삭제 취소
- ⬜ 다른 사용자의 알림 접근 차단
- ⬜ 동일 사용자 중복 확인 방지

<br/><br/>

## 개선 예정

- ⬜ 알림 검색
- ⬜ 알림 유형별 필터링
- ⬜ 알림 페이지네이션
- ⬜ 알림 보관 기간 설정
- ⬜ 오래된 알림 자동 삭제
- ⬜ 대량 알림 발송 최적화
- ⬜ 알림 중복 생성 방지
- ⬜ 알림 발송 실패 재시도
- ⬜ 이메일 및 푸시 알림 연동
- ⬜ 알림 발송 및 수신 이력 관리
