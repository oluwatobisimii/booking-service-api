# PSA API - Database Schema & Entities Implementation

## Overview

This document provides a comprehensive overview of the entities and modules created for the PSA (Property Service Apartments) API based on your database schema requirements.

## Entities Created

### 1. Core User Management

- **User Entity** (`src/modules/users/entity/user.entity.ts`)
  - Complete user management with roles, referrals, loyalty points
  - Supports: ADMIN, RECEPTIONIST, CHEF, HOUSEKEEPER, GUEST roles

### 2. Apartment Management

- **Apartment Entity** (`src/modules/apartments/entities/apartment.entity.ts`)
  - Complete apartment information with pricing, rules, and availability
- **ApartmentImage Entity** (`src/modules/apartments/entities/apartment-image.entity.ts`)
  - Image management for apartments with Cloudinary support
- **ApartmentVideo Entity** (`src/modules/apartments/entities/apartment-video.entity.ts`)
  - Video content for apartments
- **ApartmentAmenity Entity** (`src/modules/apartments/entities/apartment-amenity.entity.ts`)
  - Structured amenity management

### 3. Booking Management

- **Booking Entity** (`src/modules/bookings/entities/booking.entity.ts`)
  - Complete booking lifecycle management
  - Pricing breakdown, status tracking, guest information
- **BookingService Entity** (`src/modules/bookings/entities/booking-service.entity.ts`)
  - Additional services attached to bookings

### 4. Service Management

- **GuestService Entity** (`src/modules/services/entities/guest-service.entity.ts`)
  - Predefined services (CHEF, TRANSPORT, LAUNDRY, CELEBRATION, OTHER)
  - Pricing, scheduling, and availability management

### 5. Payment Processing

- **Payment Entity** (`src/modules/payments/entities/payment.entity.ts`)
  - Support for multiple payment gateways (PAYSTACK, FLUTTERWAVE, etc.)
  - Complete payment lifecycle tracking

### 6. Review System

- **Review Entity** (`src/modules/reviews/entities/review.entity.ts`)
  - Comprehensive review system with category ratings
  - Admin response capabilities

### 7. Marketing & Promotions

- **Coupon Entity** (`src/modules/coupons/entities/coupon.entity.ts`)
  - Flexible discount system (percentage/fixed amount)
  - Usage tracking and conditions

### 8. Content Management

- **BlogPost Entity** (`src/modules/blog/entities/blog-post.entity.ts`)
- **BlogCategory Entity** (`src/modules/blog/entities/blog-category.entity.ts`)
- **BlogTag Entity** (`src/modules/blog/entities/blog-tag.entity.ts`)
  - Complete CMS for blog content with SEO features

### 9. Customer Support

- **Inquiry Entity** (`src/modules/inquiries/entities/inquiry.entity.ts`)
  - Customer inquiry management with priority and assignment

### 10. Communication

- **Notification Entity** (`src/modules/notifications/entities/notification.entity.ts`)
  - Multi-channel notification system (EMAIL, SMS, WHATSAPP, PUSH, IN_APP)

### 11. Media Management

- **Media Entity** (`src/modules/media/entities/media.entity.ts`)
  - Centralized media file management with Cloudinary integration

### 12. Analytics

- **AnalyticsEvent Entity** (`src/modules/analytics/entities/analytics-event.entity.ts`)
  - Event tracking for business intelligence

## Enums Updated

Updated `src/common/enums/index.ts` with all required enums:

- UserRole, BookingStatus, PaymentStatus, PaymentMethod
- ServiceCategory, ServiceStatus, DiscountType
- NotificationType, NotificationChannel, NotificationStatus
- InquiryType, Priority, InquiryStatus
- PostStatus, MediaType

## Modules Created

### 1. ApartmentsModule

- **Location**: `src/modules/apartments/`
- **Features**: Complete apartment CRUD with image, video, and amenity management
- **Endpoints**: Standard REST endpoints + media management

### 2. BookingsModule

- **Location**: `src/modules/bookings/`
- **Features**: Booking lifecycle management
- **Endpoints**: Booking CRUD + guest/apartment filtering

### 3. ServicesModule

- **Location**: `src/modules/services/`
- **Features**: Guest service management
- **Endpoints**: Service CRUD + category filtering

### 4. ReviewsModule

- **Location**: `src/modules/reviews/`
- **Features**: Review system with approval workflow
- **Endpoints**: Review CRUD + apartment/guest filtering + approval

## App Module Updated

Updated `src/app.module.ts` to import all new modules:

- ApartmentsModule
- BookingsModule
- ServicesModule
- ReviewsModule

## Key Features Implemented

### 1. Relationship Management

- Proper TypeORM relationships between all entities
- Cascade deletion for dependent entities
- Lazy loading support for performance

### 2. Pricing System

- Multi-tier pricing (per night, week, month)
- Security deposits and extra guest fees
- Discount and coupon integration

### 3. Media Management

- Cloudinary integration ready
- Image and video support for apartments
- Centralized media entity for file management

### 4. Multi-role Support

- Role-based access (Admin, Staff, Guests)
- User hierarchy and referral system
- Loyalty points system

### 5. Communication System

- Multi-channel notifications
- Inquiry management with priority levels
- Review and response system

### 6. Analytics Ready

- Event tracking infrastructure
- User behavior monitoring capabilities

## Database Schema Compatibility

All entities are designed to match your provided database schema exactly, with additional flexibility for:

- JSON fields for dynamic data
- Proper indexing considerations
- Soft delete capabilities
- Audit trails (created/updated timestamps)

## Next Steps

1. **Migration Generation**: Run TypeORM migrations to create database tables
2. **Validation**: Add class-validator decorators to DTOs
3. **API Documentation**: Complete Swagger documentation
4. **Testing**: Implement unit and integration tests
5. **Authentication**: Complete role-based access control
6. **File Upload**: Implement Cloudinary file upload endpoints

## Commands to Run

```bash
# Install dependencies (if needed)
npm install

# Generate and run migrations
npm run migration:generate -- -n InitialSchema
npm run migration:run

# Start development server
npm run start:dev
```

This implementation provides a solid foundation for a comprehensive property service apartments management system with all the features specified in your database schema.
