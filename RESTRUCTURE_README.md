# PSA API - Restructured

## Project Structure

The project has been restructured to follow best practices for a scalable NestJS application:

```
src/
├── app.module.ts                  # Main application module
├── main.ts                        # Application entry point
├── common/                        # Shared utilities, decorators, guards, etc.
│   ├── decorators/               # Custom decorators
│   ├── dto/                      # Common DTOs (pagination, response)
│   ├── enums/                    # Application-wide enums
│   ├── exceptions/               # Custom exceptions
│   ├── filters/                  # Exception filters
│   ├── guards/                   # Authentication & authorization guards
│   ├── interceptors/             # Request/response interceptors
│   ├── interfaces/               # TypeScript interfaces
│   ├── middleware/               # Custom middleware
│   ├── pipes/                    # Validation pipes
│   └── utils/                    # Utility functions
├── config/                       # Configuration files
│   ├── app.config.ts            # Application configuration
│   ├── database.config.ts       # Database configuration
│   ├── jwt.config.ts            # JWT configuration
│   ├── redis.config.ts          # Redis configuration
│   ├── cloudinary.config.ts     # Cloudinary configuration
│   ├── payment.config.ts        # Payment provider configuration
│   └── index.ts                 # Config exports
├── modules/                      # Feature modules
│   ├── auth/                    # Authentication module
│   ├── users/                   # User management
│   ├── apartments/              # Apartment management
│   ├── bookings/                # Booking system
│   ├── payments/                # Payment processing
│   ├── services/                # Additional services
│   ├── reviews/                 # Review system
│   ├── blog/                    # Blog/content management
│   ├── analytics/               # Analytics & reporting
│   ├── notifications/           # Notification system
│   ├── media/                   # File upload & media management
│   ├── coupons/                 # Discount & coupon system
│   ├── inquiries/               # Customer inquiries
│   └── dashboard/               # Admin dashboard
├── database/                    # Database related files
│   ├── migrations/              # Database migrations
│   ├── seeds/                   # Database seeders
│   └── factories/               # Database factories
└── tests/                       # Test files
    ├── unit/                    # Unit tests
    ├── integration/             # Integration tests
    └── e2e/                     # End-to-end tests
```

## Key Changes Made

1. **Moved common functionality** to `src/common/` directory
2. **Restructured configuration** into individual config files
3. **Prepared module structure** for apartment rental business features
4. **Updated imports** throughout the codebase
5. **Added comprehensive types and enums** for the business domain
6. **Enhanced Swagger documentation** with proper tags
7. **Added global validation pipe** for better input validation

## Next Steps

1. Implement the apartment module with CRUD operations
2. Create booking system with availability checking
3. Integrate payment processing (Paystack/Flutterwave)
4. Set up email notifications
5. Implement media upload functionality
6. Create review and rating system
7. Add analytics and reporting features

## Configuration

Create a `.env` file with the following variables:

```env
# App Configuration
NODE_ENV=development
PORT=2728
APP_NAME=PSA API
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=psa_db
TYPEORM_SYNC=true
TYPEORM_LOGGING=false

# JWT
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_change_in_production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Payment (Paystack)
PAYSTACK_PUBLIC_KEY=pk_test_xxxxx
PAYSTACK_SECRET_KEY=sk_test_xxxxx
PAYSTACK_WEBHOOK_SECRET=whsec_xxxxx

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run start:dev

# Run tests
npm run test

# Build for production
npm run build
```

The API documentation will be available at `http://localhost:2728/api` when the server is running.
