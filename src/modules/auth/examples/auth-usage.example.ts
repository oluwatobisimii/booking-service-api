// Example usage of the restructured auth module

import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { EmailVerifiedGuard } from '../guards/email-verified.guard';
import { RolesGuard } from '../guards/roles.guard';
import { UserRole } from 'src/common/enums';
import { Roles } from '../decorators/roles.decorator';
import { RateLimitGuard } from '../guards/rate-limit.guard';
import { RateLimit } from '../decorators/rate-limit.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, EmailVerifiedGuard, RolesGuard)
export class AdminController {
  // Only accessible by ADMIN users with verified email
  @Get('dashboard')
  @Roles(UserRole.ADMIN)
  adminDashboard() {
    return { message: 'Admin dashboard data' };
  }

  // Accessible by ADMIN and RECEPTIONIST with rate limiting
  @Get('bookings')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @UseGuards(RateLimitGuard)
  @RateLimit({ max: 100, windowMs: 60000 }) // 100 requests per minute
  getBookings() {
    return { message: 'Bookings data' };
  }

  // Public endpoint with rate limiting
  @Get('public-info')
  @UseGuards(RateLimitGuard)
  @RateLimit({ max: 10, windowMs: 60000 }) // 10 requests per minute
  getPublicInfo() {
    return { message: 'Public information' };
  }
}
