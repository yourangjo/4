#!/usr/bin/env node

/**
 * Google OAuth Setup Helper
 * Helps you obtain the refresh token for Blogger API
 */

import { google } from 'googleapis';
import readline from 'readline';
import dotenv from 'dotenv';

dotenv.config();

const SCOPES = ['https://www.googleapis.com/auth/blogger'];

async function setupOAuth() {
  console.log('='.repeat(60));
  console.log('Google OAuth Setup for Blogger API');
  console.log('='.repeat(60));
  console.log();

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('Error: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env file');
    console.log('\nPlease follow these steps:');
    console.log('1. Go to https://console.cloud.google.com/');
    console.log('2. Create a new project or select existing');
    console.log('3. Enable Blogger API v3');
    console.log('4. Create OAuth 2.0 credentials (Desktop app)');
    console.log('5. Add the credentials to your .env file');
    process.exit(1);
  }

  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    'urn:ietf:wg:oauth:2.0:oob'
  );

  // Generate the auth url
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent'
  });

  console.log('Step 1: Authorize this app');
  console.log('-'.repeat(60));
  console.log('Please visit this URL to authorize the application:');
  console.log();
  console.log(authUrl);
  console.log();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Enter the authorization code from the URL: ', async (code) => {
    rl.close();

    try {
      console.log('\nStep 2: Getting tokens...');
      const { tokens } = await oauth2Client.getToken(code);

      console.log('\n' + '='.repeat(60));
      console.log('Success! Your refresh token:');
      console.log('='.repeat(60));
      console.log();
      console.log(tokens.refresh_token);
      console.log();
      console.log('Add this to your .env file as:');
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
      console.log();
      console.log('='.repeat(60));

      // Test the token
      console.log('\nStep 3: Testing the token...');
      oauth2Client.setCredentials(tokens);

      const blogger = google.blogger({
        version: 'v3',
        auth: oauth2Client,
      });

      try {
        // List user's blogs
        const response = await blogger.blogs.listByUser({
          userId: 'self'
        });

        const blogs = response.data.items || [];

        if (blogs.length > 0) {
          console.log('\nYour blogs:');
          console.log('-'.repeat(60));
          blogs.forEach((blog, index) => {
            console.log(`${index + 1}. ${blog.name}`);
            console.log(`   Blog ID: ${blog.id}`);
            console.log(`   URL: ${blog.url}`);
            console.log();
          });

          console.log('Add one of these Blog IDs to your .env file as:');
          console.log(`BLOGGER_BLOG_ID=${blogs[0].id}`);
          console.log();
          console.log('Setup complete! You can now run the automation.');
        } else {
          console.log('\nNo blogs found for this account.');
          console.log('Please create a blog at https://www.blogger.com/ first.');
        }

      } catch (error) {
        console.error('\nError testing the token:', error.message);
        console.log('The token was created but there was an error accessing blogs.');
        console.log('Please make sure Blogger API v3 is enabled in your Google Cloud project.');
      }

    } catch (error) {
      console.error('\nError getting tokens:', error.message);
      process.exit(1);
    }
  });
}

setupOAuth();
