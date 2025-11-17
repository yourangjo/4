# Google Blog Automation Skill

This skill provides automated blog posting capabilities with Google Trends integration.

## Features

- **Google Trends Integration**: Automatically fetches trending topics from Google Trends
- **AI Content Generation**: Uses OpenAI GPT to generate high-quality blog posts
- **Google Blog (Blogger) API**: Automatically posts content to your Google Blog
- **Fully Automated**: Set up once with API keys, then runs automatically
- **Customizable**: Configure posting frequency, number of posts, and more

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   - Copy `.env.example` to `.env`
   - Fill in your API keys and credentials:
     - Google OAuth credentials (Client ID, Client Secret, Refresh Token)
     - Blogger Blog ID
     - OpenAI API key

3. **Get Google OAuth Credentials**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable Blogger API v3
   - Create OAuth 2.0 credentials
   - Get refresh token using the helper script

4. **Get Blogger Blog ID**:
   - Visit your blog at blogger.com
   - Blog ID is in the URL or settings

## Usage

### One-time Post
```bash
npm start
```

### Continuous Automation
Edit `.env` and set:
```
AUTO_POST_ENABLED=true
AUTO_POST_INTERVAL_HOURS=24
```

Then run:
```bash
npm start
```

## How It Works

1. **Fetch Trends**: Queries Google Trends API for trending topics in your region
2. **Generate Content**: Uses OpenAI GPT to create a blog post about the trending topic
3. **Post to Blog**: Publishes the generated content to your Google Blog via Blogger API
4. **Repeat**: If automation is enabled, repeats at specified intervals

## Configuration Options

- `TRENDS_GEO`: Country code for trends (e.g., 'KR', 'US')
- `TRENDS_LANGUAGE`: Language for content generation
- `AUTO_POST_INTERVAL_HOURS`: Hours between automated posts
- `MAX_POSTS_PER_DAY`: Maximum posts per day limit

## Commands

- `npm start`: Run automation
- `npm run dev`: Run in development mode with auto-reload
- `npm test`: Test the configuration

## Troubleshooting

- **Authentication errors**: Check your Google OAuth credentials
- **API quota exceeded**: Blogger API has daily limits
- **Trends not loading**: Check network connection and geo settings
- **Content generation fails**: Verify OpenAI API key and quota

## Security Notes

- Never commit `.env` file to git
- Keep your API keys secure
- Regularly rotate OAuth tokens
- Monitor API usage to avoid unexpected charges
