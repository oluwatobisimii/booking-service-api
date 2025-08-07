# Bookings Module Implementation

## Overview

The Bookings Module is a comprehensive booking management system for the PSA (Property Short-term Accommodation) API. It provides full booking lifecycle management, availability checking, validation, analytics, and calendar integration.

## Features

### ✅ Core Features Implemented

1. **Booking Creation & Management**
   - Create bookings with comprehensive validation
   - Update booking details
   - Cancel bookings
   - Booking status management (pending, confirmed, completed, cancelled, no-show)
   - Payment status tracking

2. **Availability Checking**
   - Real-time availability checking for single apartments
   - Bulk availability checking for multiple apartments
   - Apartment calendar integration
   - Suggested alternative dates when unavailable

3. **Booking Validation**
   - Date validation (past dates, duration limits)
   - Guest capacity validation
   - Apartment availability validation
   - Pricing calculation with tax and fees
   - Special requirements validation

4. **Calendar Integration**
   - Monthly calendar views
   - Booking conflicts detection
   - Occupancy visualization
   - Date range filtering

5. **Booking Analytics**
   - Revenue analytics by period
   - Occupancy rate calculations
   - Booking trends analysis
   - Top performing apartments
   - Monthly and daily statistics
   - Status and payment breakdowns

## Architecture

### Controllers

#### 1. BookingsController

**Path:** `/bookings`

- Basic CRUD operations for bookings
- Guest booking operations
- Public booking endpoints

#### 2. BookingAvailabilityController

**Path:** `/bookings/availability`

- Availability checking endpoints
- Calendar integration
- Date-based queries

#### 3. AdminBookingsController

**Path:** `/admin/bookings`

- Administrative booking management
- Advanced filtering and search
- Analytics and reporting
- Booking lifecycle management

### Services

#### 1. BookingsService

Core booking operations and business logic

- Booking CRUD operations
- Validation integration
- Status management
- Guest and apartment associations

#### 2. AvailabilityService

Manages apartment availability and calendar

- Real-time availability checking
- Conflict detection
- Alternative date suggestions
- Calendar data generation

#### 3. BookingValidationService

Comprehensive booking validation

- Date validation
- Capacity validation
- Pricing calculations
- Business rule enforcement

#### 4. BookingAnalyticsService

Analytics and reporting

- Revenue tracking
- Occupancy calculations
- Trend analysis
- Statistical reporting

## API Endpoints

### Public Booking Endpoints

```typescript
// Create a booking
POST /bookings
Body: CreateBookingDto

// Get all bookings
GET /bookings

// Get booking by ID
GET /bookings/:id

// Update booking
PATCH /bookings/:id
Body: UpdateBookingDto

// Get bookings by guest
GET /bookings/guest/:guestId

// Get bookings by apartment
GET /bookings/apartment/:apartmentId
```

### Availability Endpoints

```typescript
// Check availability
POST /bookings/availability/check
Body: CheckAvailabilityDto

// Bulk availability check
POST /bookings/availability/bulk-check
Body: BulkAvailabilityDto

// Get apartment calendar
GET /bookings/availability/calendar/:apartmentId?startDate&endDate
```

### Admin Endpoints

```typescript
// Admin booking management
GET /admin/bookings?page&limit&status&paymentStatus&search
POST /admin/bookings
PATCH /admin/bookings/:id

// Booking actions
POST /admin/bookings/:id/confirm
POST /admin/bookings/:id/checkin
POST /admin/bookings/:id/checkout
POST /admin/bookings/:id/complete
DELETE /admin/bookings/:id (cancel)

// Analytics
GET /admin/bookings/analytics?startDate&endDate
GET /admin/bookings/revenue-analytics?startDate&endDate
GET /admin/bookings/occupancy-report?apartmentId&year
GET /admin/bookings/trends?days
```

## Data Transfer Objects (DTOs)

### CreateBookingDto

```typescript
{
  apartmentId: string;
  guestEmail: string;
  guestName: string;
  guestPhone?: string;
  numberOfGuests: number;
  checkInDate: string;
  checkOutDate: string;
  specialRequests?: string;
  serviceIds?: string[];
  couponCode?: string;
  referralCode?: string;
  guestId?: string;
}
```

### CheckAvailabilityDto

```typescript
{
  apartmentId: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests?: number;
}
```

### BookingQueryDto

```typescript
{
  page?: number;
  limit?: number;
  status?: BookingStatus;
  paymentStatus?: PaymentStatus;
  checkInFrom?: string;
  checkInTo?: string;
  guestEmail?: string;
  search?: string;
}
```

## Database Schema

### Booking Entity

```typescript
{
  id: string (UUID);
  bookingCode: string (unique);
  guestEmail: string;
  guestPhone?: string;
  guestName: string;
  numberOfGuests: number;
  checkInDate: Date;
  checkOutDate: Date;
  nights: number;
  basePrice: number;
  extraGuestFees: number;
  serviceCharges: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  securityDeposit: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  specialRequests?: string;
  notes?: string;
  bookedAt: Date;
  cancelledAt?: Date;
  completedAt?: Date;
  // Relations to User, Apartment, BookingService
}
```

## Business Logic

### Booking Validation Rules

1. **Date Validation**
   - Check-in date cannot be in the past
   - Check-out date must be after check-in date
   - Maximum stay duration: 365 days
   - Same-day booking warnings

2. **Capacity Validation**
   - Number of guests cannot exceed apartment capacity
   - Warnings for maximum capacity bookings

3. **Availability Validation**
   - No conflicting bookings for the same apartment
   - Real-time availability checking

4. **Pricing Calculation**
   - Base price × nights
   - Extra guest fees
   - Service charges
   - Tax calculation (10%)
   - Total amount calculation

### Booking Status Flow

```
PENDING → CONFIRMED → COMPLETED
    ↓         ↓
CANCELLED  CANCELLED
    ↓
NO_SHOW
```

### Payment Status Flow

```
PENDING → PARTIAL → PAID
    ↓                ↓
REFUNDED ←──────── REFUNDED
```

## Analytics Features

### Key Metrics

- Total bookings and revenue
- Average booking value
- Occupancy rate
- Cancellation rate
- Average stay length

### Reports

- Monthly revenue trends
- Top performing apartments
- Occupancy reports by apartment/year
- Daily booking trends
- Status and payment breakdowns

## Integration Points

### Dependencies

- **Apartments Module:** For apartment validation and details
- **Users Module:** For guest management
- **Services Module:** For additional booking services
- **Payments Module:** For payment processing
- **Notifications Module:** For booking confirmations

### Future Enhancements

- Real-time notifications
- Automated pricing rules
- Dynamic availability blocks
- Integration with external calendar systems
- Multi-language support
- Mobile app API optimizations

## Usage Examples

### Create a Booking

```typescript
const booking = await bookingsService.createWithValidation({
  apartmentId: 'apt-123',
  guestEmail: 'guest@example.com',
  guestName: 'John Doe',
  numberOfGuests: 2,
  checkInDate: '2025-08-15',
  checkOutDate: '2025-08-20',
  specialRequests: 'Late check-in requested',
});
```

### Check Availability

```typescript
const availability = await availabilityService.checkAvailability({
  apartmentId: 'apt-123',
  checkInDate: '2025-08-15',
  checkOutDate: '2025-08-20',
  numberOfGuests: 2,
});
```

### Get Analytics

```typescript
const analytics = await analyticsService.getBookingAnalytics(
  new Date('2025-01-01'),
  new Date('2025-12-31'),
);
```

## Testing

The module includes comprehensive validation and error handling:

- Input validation using class-validator
- Business rule validation
- Database constraint validation
- Error responses with detailed messages

## Security

- JWT authentication for admin endpoints
- Input sanitization and validation
- Role-based access control
- Secure data handling for guest information
