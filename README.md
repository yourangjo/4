# Google Blog Automation System

완전 자동화된 Google Blog 포스팅 시스템입니다. Google Trends에서 트렌딩 토픽을 수집하고, AI로 콘텐츠를 생성하여, Google Blog에 자동으로 포스팅합니다.

## Features

- **Google Trends 통합**: 실시간 트렌딩 토픽 자동 수집
- **AI 콘텐츠 생성**: OpenAI GPT를 사용한 고품질 블로그 포스트 생성
- **Google Blog 자동 포스팅**: Blogger API v3를 통한 자동 발행
- **완전 자동화**: API 키만 설정하면 모든 과정이 자동으로 실행
- **스케줄링**: 원하는 주기로 자동 포스팅 (시간, 일 단위)
- **일일 포스트 제한**: 과도한 포스팅 방지
- **다국어 지원**: 한국어, 영어 등 다양한 언어 지원
- **드래프트 모드**: 발행 전 검토를 위한 임시저장 기능

## Architecture

```
┌─────────────────┐
│ Google Trends   │
│   Data Source   │
└────────┬────────┘
         │
         │ Trending Topics
         ▼
┌─────────────────┐
│  AI Content     │
│  Generator      │
│  (OpenAI GPT)   │
└────────┬────────┘
         │
         │ Generated Content
         ▼
┌─────────────────┐
│  Google Blog    │
│  (Blogger API)  │
└─────────────────┘
```

## Prerequisites

- Node.js 18.0.0 이상
- Google Cloud Platform 계정
- OpenAI API 계정
- Google Blog (Blogger) 계정

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd google-blog-automation
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Google Cloud Platform

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. **Blogger API v3** 활성화
   - API 및 서비스 > 라이브러리
   - "Blogger API" 검색
   - 활성화 클릭
4. OAuth 2.0 자격 증명 생성
   - API 및 서비스 > 사용자 인증 정보
   - 사용자 인증 정보 만들기 > OAuth 클라이언트 ID
   - 애플리케이션 유형: **데스크톱 앱**
   - 클라이언트 ID와 클라이언트 보안 비밀 저장

### 4. Set Up OpenAI API

1. [OpenAI Platform](https://platform.openai.com/)에 접속
2. API Keys 메뉴에서 새 API 키 생성
3. API 키 저장

### 5. Configure Environment Variables

`.env.example`을 `.env`로 복사:

```bash
cp .env.example .env
```

`.env` 파일 편집:

```env
# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REFRESH_TOKEN=  # 다음 단계에서 생성

# Blogger Configuration
BLOGGER_BLOG_ID=  # 다음 단계에서 얻음

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Trends Configuration
TRENDS_GEO=KR          # 국가 코드 (KR, US, JP 등)
TRENDS_LANGUAGE=ko     # 언어 코드 (ko, en, ja 등)

# Automation Settings
AUTO_POST_ENABLED=true
AUTO_POST_INTERVAL_HOURS=24
MAX_POSTS_PER_DAY=3
POST_AS_DRAFT=false    # true로 설정하면 임시저장으로 저장
```

### 6. Get OAuth Refresh Token

OAuth 설정 도우미 실행:

```bash
node scripts/setup-oauth.js
```

이 스크립트는:
1. OAuth 인증 URL 제공
2. 인증 코드 입력 요청
3. Refresh Token 생성
4. 사용 가능한 블로그 목록 표시
5. Blog ID 제공

출력된 **Refresh Token**과 **Blog ID**를 `.env` 파일에 추가하세요.

### 7. Test Configuration

설정이 올바른지 테스트:

```bash
npm test
```

전체 워크플로우 테스트 (임시저장 포스트 생성):

```bash
npm test -- --full
```

## Usage

### Single Post (1회 실행)

트렌딩 토픽을 가져와 블로그 포스트 1개 생성:

```bash
npm start
```

### Continuous Automation (지속적 자동화)

`.env`에서 설정:

```env
AUTO_POST_ENABLED=true
AUTO_POST_INTERVAL_HOURS=24
```

그 다음 실행:

```bash
npm start continuous
```

또는:

```bash
npm start
```

### Multiple Posts (여러 개 생성)

한 번에 여러 포스트 생성:

```bash
npm start multiple 5  # 5개 포스트 생성
```

### Statistics (통계 보기)

블로그 통계 및 최근 포스트 확인:

```bash
npm start stats
```

### Development Mode

파일 변경 시 자동 재시작:

```bash
npm run dev
```

## Configuration Options

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | - | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | - | Yes |
| `GOOGLE_REFRESH_TOKEN` | Google OAuth Refresh Token | - | Yes |
| `BLOGGER_BLOG_ID` | Your Blogger Blog ID | - | Yes |
| `OPENAI_API_KEY` | OpenAI API Key | - | Yes |
| `OPENAI_MODEL` | OpenAI Model | gpt-4-turbo-preview | No |
| `TRENDS_GEO` | Country code for trends | KR | No |
| `TRENDS_LANGUAGE` | Language for content | ko | No |
| `TRENDS_CATEGORY` | Trends category | all | No |
| `AUTO_POST_ENABLED` | Enable automatic posting | false | No |
| `AUTO_POST_INTERVAL_HOURS` | Hours between posts | 24 | No |
| `MAX_POSTS_PER_DAY` | Maximum posts per day | 3 | No |
| `POST_AS_DRAFT` | Save as draft instead of publish | false | No |
| `DEBUG` | Enable debug logging | false | No |

### Country Codes (TRENDS_GEO)

- `KR` - South Korea
- `US` - United States
- `JP` - Japan
- `GB` - United Kingdom
- `DE` - Germany
- `FR` - France
- `CN` - China
- 등등 (ISO 3166-1 alpha-2 코드)

### Language Codes (TRENDS_LANGUAGE)

- `ko` - Korean
- `en` - English
- `ja` - Japanese
- `zh` - Chinese
- `es` - Spanish
- `fr` - French
- `de` - German

## Project Structure

```
google-blog-automation/
├── .claude/
│   └── skills/
│       └── google-blog-automation/
│           ├── skill.json          # Skill metadata
│           └── prompt.md           # Skill documentation
├── src/
│   ├── modules/
│   │   ├── googleTrends.js        # Google Trends collector
│   │   ├── contentGenerator.js    # AI content generator
│   │   └── googleBlog.js          # Blogger API poster
│   ├── utils/
│   │   ├── logger.js              # Logging utility
│   │   └── config.js              # Configuration loader
│   ├── index.js                    # Main automation workflow
│   └── test.js                     # Test suite
├── scripts/
│   └── setup-oauth.js             # OAuth setup helper
├── logs/                           # Log files (auto-generated)
├── .env                            # Environment variables (create this)
├── .env.example                    # Environment template
├── .gitignore
├── package.json
└── README.md
```

## How It Works

### Workflow

1. **Fetch Trends**
   - Google Trends API에서 현재 트렌딩 토픽 가져오기
   - 지역(GEO) 및 언어 설정에 따라 필터링
   - 가장 인기 있는 토픽 선택

2. **Generate Content**
   - 선택된 트렌딩 토픽을 OpenAI GPT에 전달
   - 관련 기사, 검색어 등의 컨텍스트 포함
   - SEO 최적화된 블로그 포스트 생성
   - 제목, 본문, 태그 자동 생성

3. **Post to Blog**
   - Blogger API를 통해 Google Blog에 포스팅
   - OAuth 2.0 인증 사용
   - 발행 또는 임시저장 옵션 선택 가능

4. **Repeat (Automation Mode)**
   - 설정된 간격으로 자동 반복
   - 일일 포스트 제한 확인
   - 에러 발생 시 자동 재시도

## Logging

모든 활동은 자동으로 로그 파일에 기록됩니다:

- 위치: `logs/automation-YYYY-MM-DD.log`
- 레벨: INFO, SUCCESS, WARN, ERROR, DEBUG
- 타임스탬프 포함
- 컬러 코딩된 콘솔 출력

디버그 로깅 활성화:

```env
DEBUG=true
```

## Troubleshooting

### "Configuration validation failed"

- `.env` 파일의 모든 필수 항목이 채워져 있는지 확인
- API 키가 올바른지 확인

### "Failed to connect to blog"

- Google OAuth 자격 증명 확인
- Blogger API가 활성화되어 있는지 확인
- Refresh Token이 유효한지 확인
- `node scripts/setup-oauth.js` 재실행

### "Failed to fetch Google Trends"

- 인터넷 연결 확인
- 국가 코드(TRENDS_GEO)가 올바른지 확인
- 방화벽 설정 확인

### "Failed to generate content"

- OpenAI API 키 확인
- OpenAI 계정의 크레딧/할당량 확인
- API 제한 확인

### "Daily post limit reached"

- 정상 동작입니다
- `MAX_POSTS_PER_DAY` 설정을 조정하거나 다음 날까지 대기

## Security Best Practices

1. **API Keys 보안**
   - `.env` 파일을 절대 커밋하지 마세요
   - `.gitignore`에 `.env`가 포함되어 있는지 확인
   - API 키를 정기적으로 교체

2. **OAuth Tokens**
   - Refresh Token을 안전하게 보관
   - 필요시 토큰 폐기 및 재발급

3. **Rate Limiting**
   - API 사용량 모니터링
   - `MAX_POSTS_PER_DAY`로 과도한 사용 방지

4. **Monitoring**
   - 로그 파일 정기적으로 확인
   - 비정상적인 활동 감지

## API Limits

### Blogger API
- 무료 할당량: 하루 25,000 요청
- 포스트 작성: 요청당 1개

### OpenAI API
- 모델별 요금제 상이
- GPT-4: 토큰당 과금
- 사용량 모니터링 권장

### Google Trends
- 공식 제한 없음
- 과도한 요청 시 일시적 차단 가능

## Advanced Usage

### Custom Content Prompts

`src/modules/contentGenerator.js`의 `getSystemPrompt()` 메서드를 수정하여 콘텐츠 생성 스타일 커스터마이징

### Scheduling with Cron

시스템 cron으로 스케줄링:

```bash
# 매일 오전 9시 실행
0 9 * * * cd /path/to/google-blog-automation && npm start
```

### Docker Deployment

Dockerfile 예제:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "start"]
```

### Multiple Blogs

여러 블로그 운영:

1. 블로그별로 별도 `.env` 파일 생성
2. 각각 다른 디렉토리에 설치
3. 별도 프로세스로 실행

## Contributing

기여를 환영합니다!

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - 자유롭게 사용, 수정, 배포 가능

## Support

- Issues: GitHub Issues 사용
- Documentation: 이 README 참조
- Examples: `src/test.js` 참조

## Changelog

### v1.0.0 (Initial Release)

- Google Trends 통합
- OpenAI GPT 콘텐츠 생성
- Blogger API 자동 포스팅
- 완전 자동화 워크플로우
- 다국어 지원
- 스케줄링 기능
- 종합 테스트 스위트

## Roadmap

- [ ] 이미지 자동 생성 및 삽입
- [ ] 소셜 미디어 연동
- [ ] 웹 UI 대시보드
- [ ] 여러 AI 모델 지원
- [ ] SEO 분석 및 최적화
- [ ] 콘텐츠 템플릿 시스템
- [ ] 통계 및 분석 대시보드

## Acknowledgments

- Google Trends API
- Google Blogger API
- OpenAI GPT API
- Node.js Community

---

**Made with Claude Code**

API 키만 설정하면 모든 것이 자동으로 동작합니다!
