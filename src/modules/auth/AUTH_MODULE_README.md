# Auth Module - Restructured Documentation

## Overview

This auth module has been restructured following best practices with separated concerns and modular architecture.

## Structure

```
src/modules/auth/
├── controllers/
│   ├── password.controller.ts      # Password reset functionality
│   └── verification.controller.ts  # Email verification functionality
├── services/
│   ├── auth.service.ts             # Core authentication logic
│   ├── jwt.service.ts              # JWT token management
│   ├── password.service.ts         # Password management
│   ├── verification.service.ts     # Email verification
│   └── social-auth.service.ts      # Social login (placeholder)
├── guards/
│   ├── roles.guard.ts              # Role-based authorization
│   ├── email-verified.guard.ts     # Email verification check
│   └── rate-limit.guard.ts         # Rate limiting
├── decorators/
│   ├── roles.decorator.ts          # @Roles() decorator
│   └── rate-limit.decorator.ts     # @RateLimit() decorator
├── dto/                            # Existing DTOs
├── auth.controller.ts              # Main auth controller (login, register, refresh)
└── auth.module.ts                  # Module configuration
```

## Features Implemented

### ✅ Core Authentication

- JWT Authentication
- User Registration
- User Login
- Token Refresh
- Logout

### ✅ Email Verification

- Send email verification OTP
- Verify OTP
- Resend OTP

### ✅ Password Management

- Request password reset
- Reset password with OTP

### ✅ Authorization

- Role-based access control
- Email verification requirement
- JWT token validation

### ✅ Security

- Rate limiting
- Input validation
- Password hashing

### ❌ Not Yet Implemented

- Two-Factor Authentication (2FA)
- Social Login (Google, Facebook)
- Advanced rate limiting with Redis
- Email templates and actual sending

## API Endpoints

### Authentication (`/auth`)

- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - User logout

### Email Verification (`/auth/verification`)

- `POST /auth/verification/email` - Request email verification
- `POST /auth/verification/otp` - Verify OTP
- `POST /auth/verification/resend` - Resend OTP

### Password Management (`/auth/password`)

- `POST /auth/password/forgot/:email` - Request password reset
- `POST /auth/password/reset` - Reset password with OTP

## Usage Examples

### Basic Authentication

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('protected')
@UseGuards(JwtAuthGuard)
export class ProtectedController {
  @Get()
  getProtectedData() {
    return { message: 'This is protected data' };
  }
}
```

### Role-Based Authorization

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../common/enums';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Get('dashboard')
  @Roles(UserRole.ADMIN)
  getAdminDashboard() {
    return { message: 'Admin only data' };
  }

  @Get('reports')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  getReports() {
    return { message: 'Admin and receptionist data' };
  }
}
```

### Email Verification Required

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { EmailVerifiedGuard } from '../auth/guards/email-verified.guard';

@Controller('verified-only')
@UseGuards(JwtAuthGuard, EmailVerifiedGuard)
export class VerifiedController {
  @Get()
  getVerifiedData() {
    return { message: 'Only verified users can see this' };
  }
}
```

### Rate Limiting

```typescript
import { Controller, Post, UseGuards } from '@nestjs/common';
import { RateLimitGuard } from '../auth/guards/rate-limit.guard';
import { RateLimit } from '../auth/decorators/rate-limit.decorator';

@Controller('api')
export class ApiController {
  @Post('upload')
  @UseGuards(RateLimitGuard)
  @RateLimit({ max: 5, windowMs: 60000 }) // 5 requests per minute
  uploadFile() {
    return { message: 'File uploaded' };
  }
}
```

## Guard Combinations

You can combine multiple guards for comprehensive protection:

```typescript
@Controller('secure')
@UseGuards(JwtAuthGuard, EmailVerifiedGuard, RolesGuard, RateLimitGuard)
export class SecureController {
  @Get('admin-data')
  @Roles(UserRole.ADMIN)
  @RateLimit({ max: 10, windowMs: 60000 })
  getAdminData() {
    // Only verified admins can access this with rate limiting
    return { message: 'Highly secure admin data' };
  }
}
```

## Environment Variables Required

```env
JWT_ACCESS_TOKEN_SECRET=your-access-token-secret
JWT_ACCESS_TOKEN_EXPIRATION=15m
JWT_REFRESH_TOKEN_SECRET=your-refresh-token-secret
JWT_REFRESH_TOKEN_EXPIRATION=7d
```

## Next Steps

To complete the auth module, you may want to add:

1. **Two-Factor Authentication (2FA)**
   - TOTP implementation
   - SMS-based 2FA
   - Backup codes

2. **Social Login**
   - Google OAuth integration
   - Facebook OAuth integration
   - GitHub OAuth integration

3. **Enhanced Security**
   - bcrypt for password hashing
   - Redis for rate limiting
   - Session management
   - Device tracking

4. **Email Service**
   - Email templates
   - SMTP configuration
   - Email queue management

5. **Audit Logging**
   - Login attempts
   - Failed authentications
   - Security events

This structure provides a solid foundation that can be easily extended with additional features while maintaining clean separation of concerns.
