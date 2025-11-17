/**
 * Content Generator Module
 * Generates blog content using OpenAI GPT
 */

import OpenAI from 'openai';
import { logger } from '../utils/logger.js';

export class ContentGenerator {
  constructor(apiKey, config = {}) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required');
    }

    this.openai = new OpenAI({
      apiKey: apiKey,
    });

    this.model = config.model || 'gpt-4-turbo-preview';
    this.language = config.language || 'ko';
    this.maxTokens = config.maxTokens || 2000;
    this.temperature = config.temperature || 0.7;
  }

  /**
   * Generate blog post from trending topic
   * @param {Object} trendData - Trending topic data
   * @returns {Promise<Object>} Generated blog post
   */
  async generateBlogPost(trendData) {
    try {
      logger.info(`Generating blog post for: ${trendData.title}`);

      const prompt = this.createPrompt(trendData);

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt()
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.maxTokens,
        temperature: this.temperature,
      });

      const content = completion.choices[0].message.content;

      // Parse the generated content
      const blogPost = this.parseGeneratedContent(content, trendData);

      logger.info(`Successfully generated blog post: ${blogPost.title}`);

      return blogPost;

    } catch (error) {
      logger.error('Error generating blog post:', error.message);
      throw new Error(`Failed to generate content: ${error.message}`);
    }
  }

  /**
   * Get system prompt for content generation
   * @returns {string} System prompt
   */
  getSystemPrompt() {
    if (this.language === 'ko') {
      return `당신은 전문 블로그 작가입니다. 트렌딩 토픽에 대해 흥미롭고 유익한 블로그 포스트를 작성합니다.

작성 가이드라인:
- 독자의 관심을 끄는 매력적인 제목 작성
- 명확하고 이해하기 쉬운 문체 사용
- 구조화된 내용 (서론, 본론, 결론)
- SEO 최적화를 고려한 키워드 활용
- 읽기 쉽게 단락 구분
- 전문적이면서도 친근한 톤 유지

응답 형식:
TITLE: [블로그 제목]
LABELS: [태그1, 태그2, 태그3]
CONTENT:
[블로그 본문 내용 - HTML 형식]`;
    } else {
      return `You are a professional blog writer. Create engaging and informative blog posts about trending topics.

Writing Guidelines:
- Create an attention-grabbing title
- Use clear and easy-to-understand language
- Structure content (introduction, body, conclusion)
- Use keywords for SEO optimization
- Break content into readable paragraphs
- Maintain professional yet friendly tone

Response Format:
TITLE: [Blog Title]
LABELS: [tag1, tag2, tag3]
CONTENT:
[Blog content - HTML format]`;
    }
  }

  /**
   * Create prompt for content generation
   * @param {Object} trendData - Trending topic data
   * @returns {string} Generated prompt
   */
  createPrompt(trendData) {
    const { title, articles, relatedQueries } = trendData;

    let prompt = '';

    if (this.language === 'ko') {
      prompt = `다음 트렌딩 토픽에 대한 블로그 포스트를 작성해주세요:\n\n`;
      prompt += `주제: ${title}\n\n`;

      if (articles && articles.length > 0) {
        prompt += `관련 기사:\n`;
        articles.slice(0, 3).forEach((article, index) => {
          prompt += `${index + 1}. ${article.title}\n`;
          if (article.snippet) {
            prompt += `   ${article.snippet}\n`;
          }
        });
        prompt += `\n`;
      }

      if (relatedQueries && relatedQueries.length > 0) {
        prompt += `관련 검색어: ${relatedQueries.slice(0, 5).join(', ')}\n\n`;
      }

      prompt += `위 정보를 바탕으로 독자들에게 유익하고 흥미로운 블로그 포스트를 작성해주세요. `;
      prompt += `최신 트렌드를 다루면서도 깊이 있는 분석과 통찰을 제공해주세요.`;

    } else {
      prompt = `Write a blog post about the following trending topic:\n\n`;
      prompt += `Topic: ${title}\n\n`;

      if (articles && articles.length > 0) {
        prompt += `Related Articles:\n`;
        articles.slice(0, 3).forEach((article, index) => {
          prompt += `${index + 1}. ${article.title}\n`;
          if (article.snippet) {
            prompt += `   ${article.snippet}\n`;
          }
        });
        prompt += `\n`;
      }

      if (relatedQueries && relatedQueries.length > 0) {
        prompt += `Related Queries: ${relatedQueries.slice(0, 5).join(', ')}\n\n`;
      }

      prompt += `Create an informative and engaging blog post based on the above information. `;
      prompt += `Cover the latest trends while providing in-depth analysis and insights.`;
    }

    return prompt;
  }

  /**
   * Parse generated content into structured blog post
   * @param {string} content - Generated content
   * @param {Object} trendData - Original trend data
   * @returns {Object} Parsed blog post
   */
  parseGeneratedContent(content, trendData) {
    try {
      const titleMatch = content.match(/TITLE:\s*(.+)/);
      const labelsMatch = content.match(/LABELS:\s*(.+)/);
      const contentMatch = content.match(/CONTENT:\s*([\s\S]+)/);

      const title = titleMatch ? titleMatch[1].trim() : trendData.title;
      const labels = labelsMatch
        ? labelsMatch[1].split(',').map(label => label.trim())
        : [trendData.title];

      let htmlContent = contentMatch ? contentMatch[1].trim() : content;

      // Ensure HTML formatting
      if (!htmlContent.includes('<p>') && !htmlContent.includes('<div>')) {
        htmlContent = htmlContent
          .split('\n\n')
          .map(para => `<p>${para.trim()}</p>`)
          .join('\n');
      }

      return {
        title,
        labels,
        content: htmlContent,
        rawContent: content,
        sourceData: {
          trendingTopic: trendData.title,
          timestamp: new Date().toISOString()
        }
      };

    } catch (error) {
      logger.error('Error parsing generated content:', error.message);
      // Return fallback structure
      return {
        title: trendData.title,
        labels: [trendData.title],
        content: content,
        rawContent: content,
        sourceData: {
          trendingTopic: trendData.title,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  /**
   * Generate multiple blog posts
   * @param {Array} trendsData - Array of trending topics
   * @param {number} count - Number of posts to generate
   * @returns {Promise<Array>} Array of generated blog posts
   */
  async generateMultiplePosts(trendsData, count = 3) {
    try {
      const posts = [];
      const limit = Math.min(count, trendsData.length);

      for (let i = 0; i < limit; i++) {
        const post = await this.generateBlogPost(trendsData[i]);
        posts.push(post);

        // Add delay to avoid rate limiting
        if (i < limit - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      logger.info(`Generated ${posts.length} blog posts`);
      return posts;

    } catch (error) {
      logger.error('Error generating multiple posts:', error.message);
      throw error;
    }
  }
}

export default ContentGenerator;
