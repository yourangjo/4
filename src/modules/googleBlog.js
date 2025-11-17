/**
 * Google Blog (Blogger) Module
 * Posts content to Google Blog using Blogger API v3
 */

import { google } from 'googleapis';
import { logger } from '../utils/logger.js';

export class GoogleBlogPoster {
  constructor(config) {
    if (!config.clientId || !config.clientSecret || !config.refreshToken) {
      throw new Error('Google OAuth credentials are required');
    }

    if (!config.blogId) {
      throw new Error('Blogger Blog ID is required');
    }

    this.blogId = config.blogId;

    // Set up OAuth2 client
    this.oauth2Client = new google.auth.OAuth2(
      config.clientId,
      config.clientSecret,
      'urn:ietf:wg:oauth:2.0:oob' // For desktop apps
    );

    this.oauth2Client.setCredentials({
      refresh_token: config.refreshToken,
    });

    // Initialize Blogger API
    this.blogger = google.blogger({
      version: 'v3',
      auth: this.oauth2Client,
    });
  }

  /**
   * Post a blog article
   * @param {Object} postData - Blog post data
   * @returns {Promise<Object>} Posted blog data
   */
  async publishPost(postData) {
    try {
      logger.info(`Publishing post: ${postData.title}`);

      const post = {
        title: postData.title,
        content: postData.content,
        labels: postData.labels || [],
      };

      const response = await this.blogger.posts.insert({
        blogId: this.blogId,
        requestBody: post,
      });

      const publishedPost = response.data;

      logger.info(`Post published successfully: ${publishedPost.url}`);

      return {
        id: publishedPost.id,
        url: publishedPost.url,
        published: publishedPost.published,
        title: publishedPost.title,
        labels: publishedPost.labels || [],
      };

    } catch (error) {
      logger.error('Error publishing post:', error.message);
      throw new Error(`Failed to publish post: ${error.message}`);
    }
  }

  /**
   * Create a draft post (not published)
   * @param {Object} postData - Blog post data
   * @returns {Promise<Object>} Draft post data
   */
  async createDraft(postData) {
    try {
      logger.info(`Creating draft: ${postData.title}`);

      const post = {
        title: postData.title,
        content: postData.content,
        labels: postData.labels || [],
      };

      const response = await this.blogger.posts.insert({
        blogId: this.blogId,
        isDraft: true,
        requestBody: post,
      });

      const draft = response.data;

      logger.info(`Draft created successfully: ${draft.id}`);

      return {
        id: draft.id,
        title: draft.title,
        labels: draft.labels || [],
        status: 'draft',
      };

    } catch (error) {
      logger.error('Error creating draft:', error.message);
      throw new Error(`Failed to create draft: ${error.message}`);
    }
  }

  /**
   * Update an existing post
   * @param {string} postId - Post ID to update
   * @param {Object} postData - New post data
   * @returns {Promise<Object>} Updated post data
   */
  async updatePost(postId, postData) {
    try {
      logger.info(`Updating post: ${postId}`);

      const post = {
        title: postData.title,
        content: postData.content,
        labels: postData.labels || [],
      };

      const response = await this.blogger.posts.update({
        blogId: this.blogId,
        postId: postId,
        requestBody: post,
      });

      const updatedPost = response.data;

      logger.info(`Post updated successfully: ${updatedPost.url}`);

      return {
        id: updatedPost.id,
        url: updatedPost.url,
        updated: updatedPost.updated,
        title: updatedPost.title,
      };

    } catch (error) {
      logger.error('Error updating post:', error.message);
      throw new Error(`Failed to update post: ${error.message}`);
    }
  }

  /**
   * Delete a post
   * @param {string} postId - Post ID to delete
   * @returns {Promise<void>}
   */
  async deletePost(postId) {
    try {
      logger.info(`Deleting post: ${postId}`);

      await this.blogger.posts.delete({
        blogId: this.blogId,
        postId: postId,
      });

      logger.info(`Post deleted successfully: ${postId}`);

    } catch (error) {
      logger.error('Error deleting post:', error.message);
      throw new Error(`Failed to delete post: ${error.message}`);
    }
  }

  /**
   * Get blog information
   * @returns {Promise<Object>} Blog information
   */
  async getBlogInfo() {
    try {
      logger.info(`Fetching blog info for: ${this.blogId}`);

      const response = await this.blogger.blogs.get({
        blogId: this.blogId,
      });

      const blog = response.data;

      return {
        id: blog.id,
        name: blog.name,
        description: blog.description,
        url: blog.url,
        published: blog.published,
        posts: blog.posts?.totalItems || 0,
      };

    } catch (error) {
      logger.error('Error fetching blog info:', error.message);
      throw new Error(`Failed to fetch blog info: ${error.message}`);
    }
  }

  /**
   * List recent posts
   * @param {number} maxResults - Maximum number of posts to retrieve
   * @returns {Promise<Array>} Array of recent posts
   */
  async listRecentPosts(maxResults = 10) {
    try {
      logger.info(`Fetching recent posts (max: ${maxResults})`);

      const response = await this.blogger.posts.list({
        blogId: this.blogId,
        maxResults: maxResults,
        fetchBodies: false,
      });

      const posts = response.data.items || [];

      return posts.map(post => ({
        id: post.id,
        title: post.title,
        url: post.url,
        published: post.published,
        updated: post.updated,
        labels: post.labels || [],
      }));

    } catch (error) {
      logger.error('Error listing posts:', error.message);
      throw new Error(`Failed to list posts: ${error.message}`);
    }
  }

  /**
   * Get a specific post
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Post data
   */
  async getPost(postId) {
    try {
      logger.info(`Fetching post: ${postId}`);

      const response = await this.blogger.posts.get({
        blogId: this.blogId,
        postId: postId,
      });

      const post = response.data;

      return {
        id: post.id,
        title: post.title,
        content: post.content,
        url: post.url,
        published: post.published,
        updated: post.updated,
        labels: post.labels || [],
        author: post.author?.displayName || 'Unknown',
      };

    } catch (error) {
      logger.error('Error fetching post:', error.message);
      throw new Error(`Failed to fetch post: ${error.message}`);
    }
  }

  /**
   * Publish multiple posts with delay
   * @param {Array} postsData - Array of post data
   * @param {number} delayMinutes - Delay between posts in minutes
   * @returns {Promise<Array>} Array of published posts
   */
  async publishMultiplePosts(postsData, delayMinutes = 0) {
    try {
      const publishedPosts = [];

      for (let i = 0; i < postsData.length; i++) {
        const post = await this.publishPost(postsData[i]);
        publishedPosts.push(post);

        // Add delay between posts if specified
        if (i < postsData.length - 1 && delayMinutes > 0) {
          logger.info(`Waiting ${delayMinutes} minutes before next post...`);
          await new Promise(resolve => setTimeout(resolve, delayMinutes * 60 * 1000));
        }
      }

      logger.info(`Published ${publishedPosts.length} posts successfully`);
      return publishedPosts;

    } catch (error) {
      logger.error('Error publishing multiple posts:', error.message);
      throw error;
    }
  }

  /**
   * Check if blog is accessible and credentials are valid
   * @returns {Promise<boolean>} True if accessible
   */
  async testConnection() {
    try {
      await this.getBlogInfo();
      logger.info('Blog connection test successful');
      return true;
    } catch (error) {
      logger.error('Blog connection test failed:', error.message);
      return false;
    }
  }
}

export default GoogleBlogPoster;
