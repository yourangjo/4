/**
 * Google Blog Automation System
 * Main entry point for the automation workflow
 */

import { GoogleTrendsCollector } from './modules/googleTrends.js';
import { ContentGenerator } from './modules/contentGenerator.js';
import { GoogleBlogPoster } from './modules/googleBlog.js';
import { config } from './utils/config.js';
import { logger } from './utils/logger.js';

class BlogAutomation {
  constructor() {
    this.config = config;
    this.postsToday = 0;
    this.lastPostDate = null;
  }

  /**
   * Initialize all modules
   */
  async initialize() {
    try {
      logger.info('='.repeat(60));
      logger.info('Google Blog Automation System');
      logger.info('='.repeat(60));

      // Validate configuration
      this.config.validate();
      this.config.display();

      logger.info('Initializing modules...');

      // Initialize Google Trends Collector
      this.trendsCollector = new GoogleTrendsCollector(
        this.config.getTrendsConfig()
      );

      // Initialize Content Generator
      this.contentGenerator = new ContentGenerator(
        this.config.openai.apiKey,
        this.config.getOpenAIConfig()
      );

      // Initialize Google Blog Poster
      this.blogPoster = new GoogleBlogPoster(
        this.config.getGoogleConfig()
      );

      // Test blog connection
      logger.info('Testing blog connection...');
      const isConnected = await this.blogPoster.testConnection();

      if (!isConnected) {
        throw new Error('Failed to connect to blog. Please check your credentials.');
      }

      const blogInfo = await this.blogPoster.getBlogInfo();
      logger.success(`Connected to blog: ${blogInfo.name} (${blogInfo.url})`);
      logger.success('All modules initialized successfully');

      return true;

    } catch (error) {
      logger.error('Initialization failed:', error.message);
      throw error;
    }
  }

  /**
   * Run single automation cycle
   */
  async runOnce() {
    try {
      logger.info('Starting automation cycle...');

      // Check daily post limit
      if (this.shouldResetDailyCounter()) {
        this.resetDailyCounter();
      }

      if (this.postsToday >= this.config.automation.maxPostsPerDay) {
        logger.warn(`Daily post limit reached (${this.config.automation.maxPostsPerDay})`);
        return null;
      }

      // Step 1: Fetch trending topics
      logger.info('Step 1: Fetching trending topics from Google Trends...');
      const trendingTopic = await this.trendsCollector.getBestTrendingTopic();
      logger.success(`Found trending topic: "${trendingTopic.title}"`);

      // Step 2: Generate blog content
      logger.info('Step 2: Generating blog content with AI...');
      const blogPost = await this.contentGenerator.generateBlogPost(trendingTopic);
      logger.success(`Generated blog post: "${blogPost.title}"`);

      // Step 3: Post to blog
      logger.info('Step 3: Publishing to Google Blog...');

      let result;
      if (this.config.automation.isDraft) {
        result = await this.blogPoster.createDraft(blogPost);
        logger.success(`Draft created: ${blogPost.title}`);
      } else {
        result = await this.blogPoster.publishPost(blogPost);
        logger.success(`Post published: ${result.url}`);
      }

      // Update counters
      this.postsToday++;
      this.lastPostDate = new Date();

      logger.info('='.repeat(60));
      logger.success('Automation cycle completed successfully!');
      logger.info(`Posts today: ${this.postsToday}/${this.config.automation.maxPostsPerDay}`);
      logger.info('='.repeat(60));

      return result;

    } catch (error) {
      logger.error('Automation cycle failed:', error.message);
      throw error;
    }
  }

  /**
   * Run continuous automation
   */
  async runContinuous() {
    try {
      logger.info('Starting continuous automation mode...');
      logger.info(`Post interval: ${this.config.automation.intervalHours} hours`);

      while (true) {
        try {
          await this.runOnce();

          const intervalMs = this.config.automation.intervalHours * 60 * 60 * 1000;
          const nextRunTime = new Date(Date.now() + intervalMs);

          logger.info(`Next run scheduled at: ${nextRunTime.toISOString()}`);
          logger.info(`Waiting ${this.config.automation.intervalHours} hours...`);

          await this.sleep(intervalMs);

        } catch (error) {
          logger.error('Error in automation cycle:', error.message);
          logger.warn('Retrying in 1 hour...');
          await this.sleep(60 * 60 * 1000); // Wait 1 hour before retry
        }
      }

    } catch (error) {
      logger.error('Continuous automation failed:', error.message);
      throw error;
    }
  }

  /**
   * Generate and post multiple articles
   * @param {number} count - Number of articles to generate
   */
  async generateMultiple(count = 3) {
    try {
      logger.info(`Generating ${count} blog posts...`);

      // Fetch multiple trends
      logger.info('Fetching trending topics...');
      const dailyTrends = await this.trendsCollector.getDailyTrends();

      const limit = Math.min(count, dailyTrends.length, this.config.automation.maxPostsPerDay - this.postsToday);

      if (limit === 0) {
        logger.warn('No posts can be created (daily limit reached or no trends found)');
        return [];
      }

      const results = [];

      for (let i = 0; i < limit; i++) {
        try {
          logger.info(`\nProcessing trend ${i + 1}/${limit}...`);

          // Generate content
          const blogPost = await this.contentGenerator.generateBlogPost(dailyTrends[i]);

          // Post to blog
          let result;
          if (this.config.automation.isDraft) {
            result = await this.blogPoster.createDraft(blogPost);
          } else {
            result = await this.blogPoster.publishPost(blogPost);
          }

          results.push(result);
          this.postsToday++;

          // Delay between posts
          if (i < limit - 1) {
            logger.info('Waiting 30 seconds before next post...');
            await this.sleep(30000);
          }

        } catch (error) {
          logger.error(`Failed to process trend ${i + 1}:`, error.message);
        }
      }

      logger.success(`\nSuccessfully created ${results.length} posts`);
      return results;

    } catch (error) {
      logger.error('Multiple generation failed:', error.message);
      throw error;
    }
  }

  /**
   * Check if daily counter should be reset
   */
  shouldResetDailyCounter() {
    if (!this.lastPostDate) return false;

    const now = new Date();
    const lastPost = new Date(this.lastPostDate);

    return now.getDate() !== lastPost.getDate() ||
      now.getMonth() !== lastPost.getMonth() ||
      now.getFullYear() !== lastPost.getFullYear();
  }

  /**
   * Reset daily post counter
   */
  resetDailyCounter() {
    logger.info('Resetting daily post counter');
    this.postsToday = 0;
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Display statistics
   */
  async displayStats() {
    try {
      const blogInfo = await this.blogPoster.getBlogInfo();
      const recentPosts = await this.blogPoster.listRecentPosts(5);

      logger.info('='.repeat(60));
      logger.info('Blog Statistics');
      logger.info('='.repeat(60));
      logger.info(`Blog Name: ${blogInfo.name}`);
      logger.info(`Blog URL: ${blogInfo.url}`);
      logger.info(`Total Posts: ${blogInfo.posts}`);
      logger.info(`Posts Today: ${this.postsToday}/${this.config.automation.maxPostsPerDay}`);

      logger.info('\nRecent Posts:');
      recentPosts.forEach((post, index) => {
        logger.info(`  ${index + 1}. ${post.title}`);
        logger.info(`     URL: ${post.url}`);
        logger.info(`     Published: ${post.published}`);
      });
      logger.info('='.repeat(60));

    } catch (error) {
      logger.error('Failed to display stats:', error.message);
    }
  }
}

// Main execution
async function main() {
  try {
    const automation = new BlogAutomation();
    await automation.initialize();

    const args = process.argv.slice(2);
    const command = args[0];

    switch (command) {
      case 'stats':
        await automation.displayStats();
        break;

      case 'multiple':
        const count = parseInt(args[1] || '3', 10);
        await automation.generateMultiple(count);
        break;

      case 'continuous':
        await automation.runContinuous();
        break;

      default:
        // Single run
        if (config.automation.enabled) {
          await automation.runContinuous();
        } else {
          await automation.runOnce();
        }
    }

  } catch (error) {
    logger.error('Fatal error:', error.message);
    process.exit(1);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default BlogAutomation;
