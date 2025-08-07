import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  name: process.env.APP_NAME || 'PSA API',
  environment: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 2728,
  url: process.env.APP_URL || `http://localhost:${process.env.PORT || 2728}`,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  apiPrefix: process.env.API_PREFIX || 'api',
  version: process.env.APP_VERSION || '1.0.0',
  timezone: process.env.TZ || 'Africa/Lagos',
  defaultLanguage: process.env.DEFAULT_LANGUAGE || 'en',
  supportedLanguages: process.env.SUPPORTED_LANGUAGES?.split(',') || ['en'],
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3000',
  ],
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760, // 10MB
  allowedImageTypes: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  allowedDocumentTypes: ['pdf', 'doc', 'docx', 'txt'],
}));
