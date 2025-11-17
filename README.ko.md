# 구글 블로그 자동화 시스템

Google Trends → AI 콘텐츠 생성 → Google Blog 자동 포스팅

## 주요 기능

- **완전 자동화**: API 키만 입력하면 모든 것이 자동으로 동작
- **Google Trends 실시간 수집**: 가장 핫한 트렌딩 토픽 자동 발견
- **AI 콘텐츠 생성**: OpenAI GPT로 고품질 블로그 포스트 작성
- **자동 포스팅**: Blogger API를 통한 완전 자동 발행
- **스마트 스케줄링**: 원하는 시간에 원하는 주기로 자동 실행
- **안전 장치**: 일일 포스트 제한으로 과도한 포스팅 방지

## 빠른 시작

### 1. 설치

```bash
npm install
cp .env.example .env
```

### 2. API 키 설정

`.env` 파일에 다음 정보 입력:

```env
# Google OAuth (https://console.cloud.google.com/)
GOOGLE_CLIENT_ID=여기에_입력
GOOGLE_CLIENT_SECRET=여기에_입력

# OpenAI API (https://platform.openai.com/)
OPENAI_API_KEY=여기에_입력

# 자동화 설정
TRENDS_GEO=KR
TRENDS_LANGUAGE=ko
AUTO_POST_ENABLED=true
AUTO_POST_INTERVAL_HOURS=24
MAX_POSTS_PER_DAY=3
```

### 3. OAuth 토큰 얻기

```bash
node scripts/setup-oauth.js
```

화면의 지시를 따라:
1. 제공된 URL로 이동
2. Google 계정으로 로그인 및 권한 승인
3. 인증 코드 복사하여 입력
4. 출력된 Refresh Token과 Blog ID를 `.env`에 추가

### 4. 테스트

```bash
npm test
```

### 5. 실행!

```bash
npm start
```

## 사용 방법

### 단일 포스트 생성

```bash
npm start
```

트렌딩 토픽 1개를 가져와서 블로그 포스트를 생성하고 발행합니다.

### 지속적 자동화

`.env`에서 `AUTO_POST_ENABLED=true` 설정 후:

```bash
npm start continuous
```

설정된 간격(기본 24시간)마다 자동으로 포스트를 생성합니다.

### 여러 포스트 한번에 생성

```bash
npm start multiple 5
```

한 번에 5개의 포스트를 생성합니다.

### 통계 확인

```bash
npm start stats
```

블로그 정보와 최근 포스트를 확인합니다.

## 작동 원리

```
1. Google Trends에서 실시간 트렌딩 토픽 수집
   ↓
2. 선택된 토픽과 관련 정보를 AI에 전달
   ↓
3. OpenAI GPT가 SEO 최적화된 블로그 포스트 작성
   ↓
4. Blogger API를 통해 Google Blog에 자동 발행
   ↓
5. 설정된 시간 후 반복 (자동화 모드)
```

## API 키 얻는 방법

### Google OAuth 자격 증명

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 프로젝트 생성 (또는 선택)
3. "API 및 서비스" > "라이브러리" > "Blogger API" 검색 및 활성화
4. "사용자 인증 정보" > "사용자 인증 정보 만들기" > "OAuth 클라이언트 ID"
5. 애플리케이션 유형: "데스크톱 앱" 선택
6. 클라이언트 ID와 클라이언트 보안 비밀을 `.env`에 복사

### OpenAI API 키

1. [OpenAI Platform](https://platform.openai.com/) 접속
2. 우측 상단 계정 메뉴 > "API keys"
3. "Create new secret key" 클릭
4. 생성된 키를 `.env`에 복사

### Blogger Blog ID

`node scripts/setup-oauth.js` 실행 시 자동으로 표시됩니다.

또는 수동으로:
1. [Blogger](https://www.blogger.com/) 접속
2. 블로그 선택
3. "설정" 메뉴
4. URL에서 `blogID=` 뒤의 숫자가 Blog ID

## 환경 변수 설명

| 변수 | 설명 | 예시 |
|------|------|------|
| `GOOGLE_CLIENT_ID` | Google OAuth 클라이언트 ID | `123456.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 클라이언트 보안 비밀 | `GOCSPX-abc123...` |
| `GOOGLE_REFRESH_TOKEN` | OAuth Refresh Token | `1//abc123...` |
| `BLOGGER_BLOG_ID` | Blogger 블로그 ID | `1234567890123456789` |
| `OPENAI_API_KEY` | OpenAI API 키 | `sk-abc123...` |
| `TRENDS_GEO` | 트렌드 수집 국가 | `KR` (한국), `US` (미국), `JP` (일본) |
| `TRENDS_LANGUAGE` | 콘텐츠 생성 언어 | `ko` (한국어), `en` (영어), `ja` (일본어) |
| `AUTO_POST_ENABLED` | 자동 포스팅 활성화 | `true` 또는 `false` |
| `AUTO_POST_INTERVAL_HOURS` | 포스팅 간격(시간) | `24` (하루에 한 번) |
| `MAX_POSTS_PER_DAY` | 하루 최대 포스트 수 | `3` |
| `POST_AS_DRAFT` | 임시저장으로 저장 | `false` (바로 발행), `true` (임시저장) |

## 문제 해결

### "Configuration validation failed"

→ `.env` 파일의 모든 필수 항목이 입력되었는지 확인하세요.

### "Failed to connect to blog"

→ Google OAuth 자격 증명을 다시 확인하고, `node scripts/setup-oauth.js`를 재실행하세요.

### "Failed to fetch Google Trends"

→ 인터넷 연결과 `TRENDS_GEO` 설정을 확인하세요.

### "Failed to generate content"

→ OpenAI API 키와 계정의 크레딧을 확인하세요.

## 보안 주의사항

- `.env` 파일은 절대 Git에 커밋하지 마세요
- API 키를 다른 사람과 공유하지 마세요
- 정기적으로 OAuth 토큰을 갱신하세요
- 로그 파일을 주기적으로 확인하세요

## 로그 확인

모든 활동은 `logs/` 디렉토리에 기록됩니다:

```bash
# 오늘 로그 보기
cat logs/automation-$(date +%Y-%m-%d).log

# 실시간 로그 보기
tail -f logs/automation-$(date +%Y-%m-%d).log
```

## 고급 사용

### Cron으로 스케줄링

매일 오전 9시에 자동 실행:

```bash
# crontab -e
0 9 * * * cd /path/to/google-blog-automation && npm start
```

### PM2로 백그라운드 실행

```bash
npm install -g pm2
pm2 start src/index.js --name blog-automation
pm2 save
pm2 startup
```

### 여러 블로그 운영

각 블로그마다 별도의 디렉토리와 `.env` 파일 사용:

```bash
# 블로그 1
cd blog1
npm start

# 블로그 2
cd blog2
npm start
```

## 비용 안내

### Google Blogger API
- **무료**: 하루 25,000 요청까지 무료

### OpenAI API
- **GPT-4 Turbo**: ~$0.01 - $0.03 per post
- **GPT-3.5 Turbo**: ~$0.001 - $0.003 per post

예상 월 비용 (하루 1 포스트, GPT-4 Turbo 사용):
- 약 $0.30 - $0.90/월

## FAQ

**Q: 설정이 어려워요. 더 쉬운 방법은 없나요?**
A: `node scripts/setup-oauth.js`를 실행하면 단계별로 안내합니다.

**Q: 하루에 몇 개까지 포스트를 올릴 수 있나요?**
A: `MAX_POSTS_PER_DAY` 설정으로 조절 가능합니다. Blogger API 제한은 하루 25,000 요청입니다.

**Q: 발행 전에 검토하고 싶어요.**
A: `.env`에서 `POST_AS_DRAFT=true`로 설정하면 임시저장으로 저장됩니다.

**Q: 여러 블로그를 운영하고 싶어요.**
A: 각 블로그마다 별도 디렉토리를 만들어 사용하세요.

**Q: 콘텐츠 품질을 개선하고 싶어요.**
A: `src/modules/contentGenerator.js`의 프롬프트를 수정하거나, `OPENAI_MODEL`을 변경하세요.

**Q: 비용이 얼마나 나올까요?**
A: OpenAI 사용량에 따라 다릅니다. 하루 1 포스트 기준 월 $0.30 - $0.90 정도입니다.

## 지원

- 버그 리포트: GitHub Issues
- 기능 제안: GitHub Discussions
- 문서: 이 README 참조

## 라이센스

MIT License - 자유롭게 사용하세요!

---

**궁금한 점이 있으시면 Issues에 남겨주세요!**
