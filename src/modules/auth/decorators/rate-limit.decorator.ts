import { SetMetadata } from '@nestjs/common';
import { RATE_LIMIT_KEY } from '../guards/rate-limit.guard';

export interface RateLimitOptions {
  max: number; // Maximum number of requests
  windowMs: number; // Time window in milliseconds
}

export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);
