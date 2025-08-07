import { registerAs } from '@nestjs/config';

export default registerAs('cloudinary', () => ({
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  secure: process.env.CLOUDINARY_SECURE === 'true' || true,
  folder: process.env.CLOUDINARY_FOLDER || 'psa-uploads',
}));
