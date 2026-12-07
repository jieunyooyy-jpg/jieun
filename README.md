# MY CALENDAR

일정과 할 일을 한 곳에서 관리하는 웹앱(PWA)입니다. 폰에서는 홈 화면에 추가해 앱처럼 쓸 수 있어요.

## 지금 되는 것 (2단계)

- 캘린더: 월간/주간 보기, 일정 추가·수정·삭제
- 반복 일정: 매일·매주·매달·매년. 하루만 삭제하거나 전체 삭제
- 드래그로 날짜 옮기기: 일정과 할 일 모두. 반복 일정은 그 날 하나만 옮겨짐 (폰에서는 길게 누른 뒤 끌기)
- 할 일: 오늘 / 예정 / 날짜 없음 / 완료로 묶어 보기, 마감일이 있으면 캘린더에도 표시
- 카테고리별로 보기. 카테고리는 추가·이름 바꾸기·색 바꾸기·삭제 가능 (기본: 일·개인·공부)

## 3단계: 로그인과 클라우드 저장

- 이메일·비밀번호 또는 구글 계정으로 가입·로그인, 비밀번호 재설정
- 데이터는 Supabase에 사용자별로 저장되고, 본인만 볼 수 있음 (Row Level Security)
- 폰과 컴퓨터에서 바뀐 내용이 실시간으로 반영됨
- 로그인 전에 이 기기에서 만든 일정·할 일은 첫 로그인 때 계정으로 옮겨짐
- Supabase 설정이 없으면 로그인 없이 이 기기에만 저장하는 모드로 실행됨

### Supabase 설정 (한 번만)

1. [supabase.com](https://supabase.com)에서 무료 프로젝트를 만든다. 지역은 Northeast Asia (Seoul) 추천.
2. 왼쪽 **SQL Editor**에서 [`supabase/schema.sql`](supabase/schema.sql) 내용을 붙여넣고 **Run**.
3. **Project Settings > API**에서 `Project URL`과 `Publishable key`(예전 화면에서는 `anon public` 키)를 복사해 `.env.local`에 넣는다 (`.env.example` 참고).
   - 이 두 값은 브라우저에 공개되어도 괜찮은 값이에요. `service_role` 키는 절대 넣지 마세요.
4. **Authentication > URL Configuration**의 Site URL에 앱 주소를 넣는다 (개발 중에는 `http://localhost:5173`).
5. (선택) 구글 로그인: **Authentication > Providers > Google**을 켜고, Google Cloud에서 만든 OAuth 클라이언트 ID/비밀을 넣는다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm test         # 반복 일정 테스트
npm run build    # 배포용 빌드 (dist/)
```
