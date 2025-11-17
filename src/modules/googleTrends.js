/**
 * Google Trends Module
 * Fetches trending topics from Google Trends API
 */

import googleTrends from 'google-trends-api';
import { logger } from '../utils/logger.js';

export class GoogleTrendsCollector {
  constructor(config = {}) {
    this.geo = config.geo || 'KR';
    this.language = config.language || 'ko';
    this.category = config.category || 'all';
  }

  /**
   * Get daily trending searches
   * @returns {Promise<Array>} Array of trending topics
   */
  async getDailyTrends() {
    try {
      logger.info('Fetching daily trends...');

      const results = await googleTrends.dailyTrends({
        geo: this.geo,
      });

      const data = JSON.parse(results);
      const trendingSearches = data.default.trendingSearchesDays[0].trendingSearches;

      const trends = trendingSearches.map(trend => ({
        title: trend.title.query,
        formattedTraffic: trend.formattedTraffic,
        relatedQueries: trend.relatedQueries?.map(q => q.query) || [],
        articles: trend.articles?.map(article => ({
          title: article.title,
          snippet: article.snippet,
          source: article.source,
          url: article.url
        })) || []
      }));

      logger.info(`Found ${trends.length} trending topics`);
      return trends;

    } catch (error) {
      logger.error('Error fetching daily trends:', error.message);
      throw new Error(`Failed to fetch Google Trends: ${error.message}`);
    }
  }

  /**
   * Get real-time trending searches
   * @returns {Promise<Array>} Array of real-time trending topics
   */
  async getRealTimeTrends() {
    try {
      logger.info('Fetching real-time trends...');

      const results = await googleTrends.realTimeTrends({
        geo: this.geo,
        category: this.category,
      });

      const data = JSON.parse(results);
      const featuredStories = data.storySummaries?.trendingStories || [];

      const trends = featuredStories.map(story => ({
        title: story.title,
        entityNames: story.entityNames || [],
        articles: story.articles?.map(article => ({
          title: article.articleTitle,
          snippet: article.snippet,
          source: article.source,
          url: article.url,
          time: article.time
        })) || []
      }));

      logger.info(`Found ${trends.length} real-time trending topics`);
      return trends;

    } catch (error) {
      logger.error('Error fetching real-time trends:', error.message);
      throw new Error(`Failed to fetch real-time trends: ${error.message}`);
    }
  }

  /**
   * Get interest over time for a specific keyword
   * @param {string} keyword - Keyword to search
   * @returns {Promise<Object>} Interest over time data
   */
  async getInterestOverTime(keyword) {
    try {
      logger.info(`Fetching interest over time for: ${keyword}`);

      const results = await googleTrends.interestOverTime({
        keyword: keyword,
        geo: this.geo,
        startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      });

      const data = JSON.parse(results);
      return data;

    } catch (error) {
      logger.error('Error fetching interest over time:', error.message);
      throw new Error(`Failed to fetch interest data: ${error.message}`);
    }
  }

  /**
   * Get related queries for a keyword
   * @param {string} keyword - Keyword to search
   * @returns {Promise<Object>} Related queries data
   */
  async getRelatedQueries(keyword) {
    try {
      logger.info(`Fetching related queries for: ${keyword}`);

      const results = await googleTrends.relatedQueries({
        keyword: keyword,
        geo: this.geo,
      });

      const data = JSON.parse(results);
      return data;

    } catch (error) {
      logger.error('Error fetching related queries:', error.message);
      throw new Error(`Failed to fetch related queries: ${error.message}`);
    }
  }

  /**
   * Get the best trending topic for blog post
   * @returns {Promise<Object>} Best trending topic with details
   */
  async getBestTrendingTopic() {
    try {
      const dailyTrends = await this.getDailyTrends();

      if (dailyTrends.length === 0) {
        throw new Error('No trending topics found');
      }

      // Select the top trending topic
      const topTrend = dailyTrends[0];

      // Get additional data
      const relatedQueries = await this.getRelatedQueries(topTrend.title);

      return {
        ...topTrend,
        relatedQueriesData: relatedQueries,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Error getting best trending topic:', error.message);
      throw error;
    }
  }
}

export default GoogleTrendsCollector;
