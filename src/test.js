/**
 * Test Script
 * Tests all modules individually
 */

import { GoogleTrendsCollector } from './modules/googleTrends.js';
import { ContentGenerator } from './modules/contentGenerator.js';
import { GoogleBlogPoster } from './modules/googleBlog.js';
import { config } from './utils/config.js';
import { logger } from './utils/logger.js';

async function testConfiguration() {
  logger.info('='.repeat(60));
  logger.info('Test 1: Configuration');
  logger.info('='.repeat(60));

  try {
    config.validate();
    config.display();
    logger.success('Configuration test passed');
    return true;
  } catch (error) {
    logger.error('Configuration test failed:', error.message);
    return false;
  }
}

async function testGoogleTrends() {
  logger.info('\n' + '='.repeat(60));
  logger.info('Test 2: Google Trends');
  logger.info('='.repeat(60));

  try {
    const trendsCollector = new GoogleTrendsCollector(config.getTrendsConfig());

    logger.info('Fetching daily trends...');
    const trends = await trendsCollector.getDailyTrends();

    if (trends && trends.length > 0) {
      logger.success(`Found ${trends.length} trending topics`);
      logger.info(`Top trend: ${trends[0].title}`);
      logger.info(`Traffic: ${trends[0].formattedTraffic}`);
      return true;
    } else {
      logger.error('No trends found');
      return false;
    }

  } catch (error) {
    logger.error('Google Trends test failed:', error.message);
    return false;
  }
}

async function testContentGeneration() {
  logger.info('\n' + '='.repeat(60));
  logger.info('Test 3: Content Generation');
  logger.info('='.repeat(60));

  try {
    const contentGenerator = new ContentGenerator(
      config.openai.apiKey,
      config.getOpenAIConfig()
    );

    const mockTrendData = {
      title: '테스트 트렌딩 토픽',
      articles: [
        {
          title: '테스트 기사 1',
          snippet: '이것은 테스트 기사입니다.'
        }
      ],
      relatedQueries: ['테스트', '예제']
    };

    logger.info('Generating test blog post...');
    const blogPost = await contentGenerator.generateBlogPost(mockTrendData);

    if (blogPost && blogPost.title && blogPost.content) {
      logger.success('Content generation successful');
      logger.info(`Title: ${blogPost.title}`);
      logger.info(`Content length: ${blogPost.content.length} characters`);
      logger.info(`Labels: ${blogPost.labels.join(', ')}`);
      return true;
    } else {
      logger.error('Invalid blog post generated');
      return false;
    }

  } catch (error) {
    logger.error('Content generation test failed:', error.message);
    return false;
  }
}

async function testBloggerAPI() {
  logger.info('\n' + '='.repeat(60));
  logger.info('Test 4: Blogger API Connection');
  logger.info('='.repeat(60));

  try {
    const blogPoster = new GoogleBlogPoster(config.getGoogleConfig());

    logger.info('Testing blog connection...');
    const isConnected = await blogPoster.testConnection();

    if (!isConnected) {
      logger.error('Failed to connect to blog');
      return false;
    }

    logger.info('Fetching blog info...');
    const blogInfo = await blogPoster.getBlogInfo();

    logger.success('Blog connection successful');
    logger.info(`Blog Name: ${blogInfo.name}`);
    logger.info(`Blog URL: ${blogInfo.url}`);
    logger.info(`Total Posts: ${blogInfo.posts}`);

    logger.info('Fetching recent posts...');
    const recentPosts = await blogPoster.listRecentPosts(3);
    logger.info(`Recent posts: ${recentPosts.length}`);

    return true;

  } catch (error) {
    logger.error('Blogger API test failed:', error.message);
    return false;
  }
}

async function testFullWorkflow() {
  logger.info('\n' + '='.repeat(60));
  logger.info('Test 5: Full Workflow (Draft Mode)');
  logger.info('='.repeat(60));

  try {
    // Initialize modules
    const trendsCollector = new GoogleTrendsCollector(config.getTrendsConfig());
    const contentGenerator = new ContentGenerator(
      config.openai.apiKey,
      config.getOpenAIConfig()
    );
    const blogPoster = new GoogleBlogPoster(config.getGoogleConfig());

    // Get trending topic
    logger.info('Step 1: Fetching trending topic...');
    const trendingTopic = await trendsCollector.getBestTrendingTopic();
    logger.success(`Got trending topic: ${trendingTopic.title}`);

    // Generate content
    logger.info('Step 2: Generating content...');
    const blogPost = await contentGenerator.generateBlogPost(trendingTopic);
    logger.success(`Generated post: ${blogPost.title}`);

    // Create draft
    logger.info('Step 3: Creating draft post...');
    const draft = await blogPoster.createDraft(blogPost);
    logger.success(`Draft created: ${draft.title}`);
    logger.info(`Draft ID: ${draft.id}`);

    logger.success('Full workflow test passed');
    logger.warn('Note: A draft post was created. Check your blog to verify.');

    return true;

  } catch (error) {
    logger.error('Full workflow test failed:', error.message);
    return false;
  }
}

async function runAllTests() {
  logger.info('\n');
  logger.info('╔' + '═'.repeat(58) + '╗');
  logger.info('║' + ' '.repeat(58) + '║');
  logger.info('║' + '  Google Blog Automation - Test Suite  '.padEnd(58) + '║');
  logger.info('║' + ' '.repeat(58) + '║');
  logger.info('╚' + '═'.repeat(58) + '╝');
  logger.info('\n');

  const results = {
    configuration: false,
    googleTrends: false,
    contentGeneration: false,
    bloggerAPI: false,
    fullWorkflow: false
  };

  // Run tests
  results.configuration = await testConfiguration();

  if (results.configuration) {
    results.googleTrends = await testGoogleTrends();
    results.contentGeneration = await testContentGeneration();
    results.bloggerAPI = await testBloggerAPI();

    // Only run full workflow if all previous tests passed
    if (results.googleTrends && results.contentGeneration && results.bloggerAPI) {
      const runFullTest = process.argv.includes('--full');
      if (runFullTest) {
        results.fullWorkflow = await testFullWorkflow();
      } else {
        logger.info('\n' + '='.repeat(60));
        logger.info('Skipping full workflow test');
        logger.info('Run with --full flag to create a test draft post');
        logger.info('='.repeat(60));
      }
    }
  }

  // Summary
  logger.info('\n');
  logger.info('='.repeat(60));
  logger.info('Test Summary');
  logger.info('='.repeat(60));

  const testNames = {
    configuration: 'Configuration',
    googleTrends: 'Google Trends',
    contentGeneration: 'Content Generation',
    bloggerAPI: 'Blogger API',
    fullWorkflow: 'Full Workflow'
  };

  Object.entries(results).forEach(([key, passed]) => {
    const status = passed ? '✓ PASS' : '✗ FAIL';
    const color = passed ? '\x1b[32m' : '\x1b[31m';
    logger.info(`${color}${status}\x1b[0m ${testNames[key]}`);
  });

  logger.info('='.repeat(60));

  const allPassed = Object.values(results).every(r => r);
  if (allPassed) {
    logger.success('\nAll tests passed! System is ready to use.');
  } else {
    logger.error('\nSome tests failed. Please check your configuration.');
  }

  logger.info('\n');
}

// Run tests
runAllTests().catch(error => {
  logger.error('Test suite error:', error);
  process.exit(1);
});
