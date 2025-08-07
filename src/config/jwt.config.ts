import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production',
  refreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    'your_jwt_refresh_secret_key_change_in_production',
  accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  issuer: process.env.JWT_ISSUER || 'psa-api',
  audience: process.env.JWT_AUDIENCE || 'psa-app',
}));
