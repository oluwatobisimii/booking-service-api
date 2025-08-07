# Users Module

A comprehensive user management system for the PSA API that provides user management, profile management, role assignment, and user analytics capabilities.

## Features

### 🔧 User Management

- Create, read, update, and delete users
- User search and pagination
- Email and phone verification
- User status management (active/inactive)
- Soft delete functionality

### 👤 Profile Management

- User profile viewing and editing
- Avatar upload and management
- Personal information management
- Profile statistics
- Account deactivation

### 🛡️ Role Assignment

- Dynamic role assignment
- Role-based access control
- User role management
- Permission management

### 📊 User Analytics

- Comprehensive user analytics dashboard
- User activity tracking
- Retention metrics
- Demographic insights
- Growth analytics
- Referral tracking

## Controllers

### UsersController (`/users`)

General user management endpoints for authenticated users.

**Endpoints:**

- `POST /users` - Create a new user
- `GET /users` - Get all users with pagination and search
- `GET /users/me` - Get current user profile
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user by ID
- `DELETE /users/:id` - Delete user (soft delete)
- `GET /users/:id/analytics` - Get user-specific analytics
- `POST /users/:id/verify-email` - Verify user email
- `POST /users/:id/verify-phone` - Verify user phone
- `POST /users/:id/toggle-status` - Toggle user active status

### ProfileController (`/profile`)

User profile management endpoints for current user.

**Endpoints:**

- `GET /profile` - Get current user profile
- `PATCH /profile` - Update current user profile
- `POST /profile/avatar` - Upload user avatar
- `GET /profile/stats` - Get user statistics
- `DELETE /profile` - Delete user profile (deactivate account)

### AdminUsersController (`/admin/users`)

Administrative user management endpoints with advanced features.

**Endpoints:**

- `GET /admin/users/analytics` - Get comprehensive user analytics
- `GET /admin/users/analytics/activity` - Get user activity statistics
- `GET /admin/users/analytics/retention` - Get user retention metrics
- `GET /admin/users/analytics/demographics` - Get demographic insights
- `GET /admin/users` - Get all users (Admin only)
- `GET /admin/users/:id` - Get user by ID (Admin only)
- `PATCH /admin/users/:id` - Update user by ID (Admin only)
- `POST /admin/users/:id/assign-role` - Assign role to user
- `POST /admin/users/:id/toggle-status` - Toggle user active status
- `POST /admin/users/:id/verify-email` - Manually verify user email
- `POST /admin/users/:id/verify-phone` - Manually verify user phone
- `DELETE /admin/users/:id` - Delete user (Admin only)
- `GET /admin/users/:id/analytics` - Get user-specific analytics

## Services

### UsersService

Core user management service providing CRUD operations and user utilities.

**Key Methods:**

- `createUser(createUserDto)` - Create a new user
- `findAll(pagination, search)` - Get paginated users with search
- `findById(id)` - Find user by ID
- `update(id, updateDto)` - Update user
- `remove(id)` - Soft delete user
- `verifyEmail(id)` - Verify user email
- `verifyPhone(id)` - Verify user phone
- `toggleStatus(id)` - Toggle user status
- `getUserAnalytics(id)` - Get user-specific analytics

### ProfileService

User profile management service for profile-related operations.

**Key Methods:**

- `getProfile(userId)` - Get user profile
- `updateProfile(userId, updateDto)` - Update user profile
- `updateAvatar(userId, avatarUrl)` - Update user avatar
- `getUserStats(userId)` - Get user statistics
- `deleteProfile(userId)` - Delete user profile

### UserAnalyticsService

Advanced analytics service providing insights and metrics.

**Key Methods:**

- `getUserAnalytics()` - Get comprehensive analytics
- `getUserActivityStats()` - Get activity statistics
- `getUserRetentionMetrics()` - Get retention metrics
- `getDemographicInsights()` - Get demographic data

## DTOs

### Input DTOs

- `CreateUserDto` - User creation data
- `UpdateUserDto` - User update data
- `UpdateProfileDto` - Profile update data
- `AssignRoleDto` - Role assignment data

### Response DTOs

- `UserResponseDto` - Sanitized user response
- `PaginatedResponseDto<UserResponseDto>` - Paginated user list

## Authentication & Authorization

All endpoints require JWT authentication via the `JwtAuthGuard`. Admin endpoints should additionally implement role-based authorization (to be implemented based on your role system).

## Usage Examples

### Creating a User

```typescript
POST /users
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": "GUEST"
}
```

### Updating Profile

```typescript
PATCH /profile
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+1987654321",
  "address": "123 Main St, City, Country"
}
```

### Getting Analytics

```typescript
GET / admin / users / analytics;
// Returns comprehensive user analytics including:
// - Total users, active users, verified users
// - New users this month
// - Users by role
// - User growth chart
```

## Database Relations

The User entity supports:

- Self-referential relationship for referrals (`referredBy`)
- Future relations with bookings, reviews, payments (commented out for future implementation)

## Security Features

- Password hashing (handled in auth service)
- Email verification workflow
- Phone verification workflow
- Soft delete for data retention
- Input validation and sanitization
- JWT-based authentication

## Error Handling

All services include proper error handling with:

- `NotFoundException` for missing users
- `ConflictException` for duplicate users
- Input validation errors
- Standardized API responses

## File Structure

```
src/modules/users/
├── controllers/
│   ├── users.controller.ts
│   ├── profile.controller.ts
│   ├── admin-users.controller.ts
│   └── index.ts
├── dto/
│   ├── create-user.dto.ts
│   ├── update-user.dto.ts
│   ├── update-profile.dto.ts
│   ├── assign-role.dto.ts
│   ├── user-response.dto.ts
│   └── index.ts
├── entity/
│   ├── user.entity.ts
│   └── index.ts
├── services/
│   ├── profile.service.ts
│   ├── user-analytics.service.ts
│   └── index.ts
├── users.service.ts
├── users.module.ts
└── README.md
```

## Future Enhancements

1. **Real-time Notifications**: Integration with notification service
2. **Advanced Analytics**: More detailed user behavior tracking
3. **Bulk Operations**: Bulk user import/export functionality
4. **Audit Logging**: Track all user-related operations
5. **Advanced Search**: Full-text search capabilities
6. **Data Export**: User data export in various formats
7. **Integration APIs**: Third-party service integrations
8. **Advanced Permissions**: Granular permission system

## Dependencies

- `@nestjs/common` - Core NestJS functionality
- `@nestjs/typeorm` - Database ORM
- `typeorm` - Database operations
- `class-validator` - Input validation
- `@nestjs/swagger` - API documentation
- `@nestjs/platform-express` - File upload support

This module provides a solid foundation for user management in your PSA application with room for future enhancements and scaling.
