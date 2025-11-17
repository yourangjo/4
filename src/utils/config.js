/**
 * Configuration Utility
 * Loads and validates configuration from environment variables
 */

import dotenv from 'dotenv';
import { logger } from './logger.js';

// Load environment variables
dotenv.config();

export class Config {
  constructor() {
    this.loadConfig();
  }

  loadConfig() {
    this.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    };

    this.blogger = {
      blogId: process.env.BLOGGER_BLOG_ID,
    };

    this.openai = {
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    };

    this.trends = {
      geo: process.env.TRENDS_GEO || 'KR',
      language: process.env.TRENDS_LANGUAGE || 'ko',
      category: process.env.TRENDS_CATEGORY || 'all',
    };

    this.automation = {
      enabled: process.env.AUTO_POST_ENABLED === 'true',
      intervalHours: parseInt(process.env.AUTO_POST_INTERVAL_HOURS || '24', 10),
      maxPostsPerDay: parseInt(process.env.MAX_POSTS_PER_DAY || '3', 10),
      isDraft: process.env.POST_AS_DRAFT === 'true',
    };
  }

  validate() {
    const errors = [];

    // Validate Google credentials
    if (!this.google.clientId) {
      errors.push('GOOGLE_CLIENT_ID is required');
    }
    if (!this.google.clientSecret) {
      errors.push('GOOGLE_CLIENT_SECRET is required');
    }
    if (!this.google.refreshToken) {
      errors.push('GOOGLE_REFRESH_TOKEN is required');
    }

    // Validate Blogger
    if (!this.blogger.blogId) {
      errors.push('BLOGGER_BLOG_ID is required');
    }

    // Validate OpenAI
    if (!this.openai.apiKey) {
      errors.push('OPENAI_API_KEY is required');
    }

    if (errors.length > 0) {
      logger.error('Configuration validation failed:');
      errors.forEach(error => logger.error(`  - ${error}`));
      throw new Error('Invalid configuration. Please check your .env file.');
    }

    logger.success('Configuration validated successfully');
    return true;
  }

  getGoogleConfig() {
    return {
      clientId: this.google.clientId,
      clientSecret: this.google.clientSecret,
      refreshToken: this.google.refreshToken,
      blogId: this.blogger.blogId,
    };
  }

  getOpenAIConfig() {
    return {
      apiKey: this.openai.apiKey,
      model: this.openai.model,
      language: this.trends.language,
    };
  }

  getTrendsConfig() {
    return {
      geo: this.trends.geo,
      language: this.trends.language,
      category: this.trends.category,
    };
  }

  getAutomationConfig() {
    return this.automation;
  }

  display() {
    logger.info('Current Configuration:');
    logger.info(`  Google OAuth: ${this.google.clientId ? 'Configured' : 'Not configured'}`);
    logger.info(`  Blogger Blog ID: ${this.blogger.blogId || 'Not set'}`);
    logger.info(`  OpenAI API: ${this.openai.apiKey ? 'Configured' : 'Not configured'}`);
    logger.info(`  Trends Region: ${this.trends.geo}`);
    logger.info(`  Content Language: ${this.trends.language}`);
    logger.info(`  Auto-posting: ${this.automation.enabled ? 'Enabled' : 'Disabled'}`);
    if (this.automation.enabled) {
      logger.info(`  Post Interval: ${this.automation.intervalHours} hours`);
      logger.info(`  Max Posts/Day: ${this.automation.maxPostsPerDay}`);
    }
  }
}

export const config = new Config();
export default config;
