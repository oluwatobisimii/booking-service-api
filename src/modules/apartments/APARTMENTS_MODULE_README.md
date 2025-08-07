# Apartments Module

A comprehensive apartment management system for the PSA API with full CRUD operations, media management, availability calendar, pricing management, and amenities management.

## Features

### 🏠 Apartment CRUD

- **Create, Read, Update, Delete** apartments
- **Search & Filtering** with pagination
- **Duplicate** apartments
- **Toggle status** and availability
- **Featured** apartments listing
- **Statistics** and analytics

### 📸 Media Management

- **Image Management**: Upload, update, delete, reorder, set primary
- **Video Management**: Upload, update, delete
- **Bulk Operations**: Add multiple media items at once
- **Statistics**: Track media usage

### 📅 Availability Calendar

- **Date-based availability** management
- **Bulk date operations** (block/unblock ranges)
- **Monthly calendar** views
- **Availability checking** for bookings
- **Status tracking**: Available, Blocked, Reserved, Maintenance
- **Price overrides** per date
- **Statistics** and occupancy rates

### 💰 Pricing Management

- **Dynamic pricing** rules
- **Seasonal pricing** (Low, Medium, High, Peak seasons)
- **Date-range specific** pricing
- **Discount management**
- **Price calculation** for dates and ranges
- **Priority-based** rule application
- **Statistics** and analytics

### 🏷️ Amenities Management

- **Global amenities** catalog
- **Category-based** organization
- **Apartment-specific** amenity assignment
- **Bulk operations** for amenity management
- **Popular amenities** tracking
- **Search functionality**

## API Endpoints

### Apartments (Main)

```
GET    /apartments                    # List apartments with filters
GET    /apartments/featured          # Get featured apartments
GET    /apartments/search            # Advanced search
GET    /apartments/stats             # Statistics
GET    /apartments/:id               # Get apartment details
GET    /apartments/:id/summary       # Get apartment summary
POST   /apartments                   # Create apartment
PATCH  /apartments/:id               # Update apartment
DELETE /apartments/:id               # Delete apartment
POST   /apartments/:id/duplicate     # Duplicate apartment
PATCH  /apartments/:id/toggle-status # Toggle active status
PATCH  /apartments/:id/toggle-availability # Toggle availability
```

### Availability Management

```
GET    /apartments/:id/availability/range          # Get availability for date range
GET    /apartments/:id/availability/calendar/:year/:month # Monthly calendar
GET    /apartments/:id/availability/stats/:year    # Availability statistics
GET    /apartments/:id/availability/:date          # Get specific date availability
POST   /apartments/:id/availability                # Create availability
PUT    /apartments/:id/availability/:date          # Update specific date
DELETE /apartments/:id/availability/:date          # Delete specific date
POST   /apartments/:id/availability/bulk           # Bulk update dates
POST   /apartments/:id/availability/block          # Block date range
GET    /apartments/:id/availability/check/available # Check availability
```

### Media Management

```
GET    /apartments/:id/media                # Get all media
GET    /apartments/:id/media/images         # Get images
GET    /apartments/:id/media/videos         # Get videos
GET    /apartments/:id/media/stats          # Media statistics
POST   /apartments/:id/media/images         # Add image
POST   /apartments/:id/media/videos         # Add video
POST   /apartments/:id/media/bulk           # Bulk add media
PUT    /apartments/:id/media/images/:imageId # Update image
PUT    /apartments/:id/media/videos/:videoId # Update video
PUT    /apartments/:id/media/images/reorder  # Reorder images
PUT    /apartments/:id/media/images/:imageId/primary # Set primary image
DELETE /apartments/:id/media/images/:imageId # Delete image
DELETE /apartments/:id/media/videos/:videoId # Delete video
DELETE /apartments/:id/media/all            # Delete all media
```

### Pricing Management

```
GET    /apartments/:id/pricing              # Get pricing rules
GET    /apartments/:id/pricing/seasonal     # Get seasonal pricing
GET    /apartments/:id/pricing/stats        # Pricing statistics
GET    /apartments/:id/pricing/calculate    # Calculate price for date
GET    /apartments/:id/pricing/calculate/range # Calculate price range
POST   /apartments/:id/pricing              # Create pricing rule
POST   /apartments/:id/pricing/seasonal     # Create seasonal pricing
GET    /apartments/:id/pricing/:ruleId      # Get pricing rule
PUT    /apartments/:id/pricing/:ruleId      # Update pricing rule
DELETE /apartments/:id/pricing/:ruleId      # Delete pricing rule
```

### Amenities Management

```
GET    /amenities                    # List all amenities
GET    /amenities/stats             # Amenities statistics
GET    /amenities/popular           # Most popular amenities
GET    /amenities/:id               # Get amenity details
POST   /amenities                   # Create amenity
PUT    /amenities/:id               # Update amenity
DELETE /amenities/:id               # Delete amenity

GET    /apartments/:id/amenities    # Get apartment amenities
POST   /apartments/:id/amenities    # Assign amenity
POST   /apartments/:id/amenities/bulk # Bulk assign amenities
PUT    /apartments/:id/amenities/replace # Replace all amenities
DELETE /apartments/:id/amenities/:name # Remove amenity
```

## Database Entities

### Core Entities

- **Apartment**: Main apartment entity with all details
- **ApartmentAvailability**: Date-based availability tracking
- **ApartmentPricing**: Pricing rules and calculations
- **Amenity**: Global amenities catalog
- **ApartmentAmenity**: Apartment-specific amenity assignments
- **ApartmentImage**: Image management
- **ApartmentVideo**: Video management

### Key Features by Entity

#### Apartment

- Comprehensive property details
- Status and availability management
- Pricing information
- Location data
- Rules and policies

#### ApartmentAvailability

- Date-specific availability status
- Price overrides
- Minimum/maximum stay requirements
- Notes and comments

#### ApartmentPricing

- Multiple pricing types (Daily, Weekly, Monthly, Seasonal)
- Season categories (Low, Medium, High, Peak)
- Date range restrictions
- Priority-based rule application
- Discount management

#### Amenity

- Categorized amenity system
- Icon and description support
- Active/inactive status
- Sort ordering

## Usage Examples

### Create an Apartment

```typescript
const apartment = await apartmentsService.create({
  name: 'Luxury Downtown Apartment',
  description: 'Beautiful 2-bedroom apartment in the heart of downtown',
  type: ApartmentType.TWO_BEDROOM,
  bedrooms: 2,
  bathrooms: 2,
  maxOccupancy: 4,
  pricePerNight: 150.0,
  // ... other fields
});
```

### Manage Availability

```typescript
// Block dates for maintenance
await availabilityService.blockDates(
  apartmentId,
  new Date('2024-08-15'),
  new Date('2024-08-20'),
  'Maintenance work',
);

// Check availability
const isAvailable = await availabilityService.isAvailable(
  apartmentId,
  new Date('2024-08-01'),
  new Date('2024-08-05'),
);
```

### Calculate Pricing

```typescript
// Calculate price for a specific date
const priceResult = await pricingService.calculatePrice(
  apartmentId,
  new Date('2024-12-25'),
  PricingType.DAILY,
);

// Calculate price for a range
const rangePrice = await pricingService.calculateRangePrice(
  apartmentId,
  new Date('2024-08-01'),
  new Date('2024-08-05'),
);
```

### Manage Media

```typescript
// Add an image
const image = await mediaService.addImage(apartmentId, {
  url: 'https://example.com/image.jpg',
  description: 'Living room view',
  isPrimary: true,
});

// Bulk add media
await mediaService.bulkAddMedia(apartmentId, {
  images: [
    { url: 'image1.jpg', description: 'Bedroom' },
    { url: 'image2.jpg', description: 'Kitchen' },
  ],
  videos: [{ url: 'tour.mp4', title: 'Apartment Tour' }],
});
```

### Manage Amenities

```typescript
// Create an amenity
const amenity = await amenitiesService.create({
  name: 'WiFi',
  category: AmenityCategory.TECHNOLOGY,
  description: 'High-speed wireless internet',
});

// Assign to apartment
await amenitiesService.assignToApartment(apartmentId, {
  amenityId: amenity.id,
});
```

## Architecture

### Services

- **ApartmentsService**: Main apartment operations
- **AvailabilityService**: Calendar and availability management
- **PricingService**: Dynamic pricing calculations
- **ApartmentMediaService**: Media file management
- **AmenitiesService**: Amenities catalog and assignments

### Controllers

- **ApartmentsController**: Main apartment endpoints
- **ApartmentAvailabilityController**: Availability management
- **ApartmentPricingController**: Pricing management
- **ApartmentMediaController**: Media management
- **AmenitiesController**: Global amenities
- **ApartmentAmenitiesController**: Apartment-specific amenities

### DTOs

- Comprehensive validation for all operations
- Swagger/OpenAPI documentation
- Type-safe request/response handling

## Future Enhancements

- [ ] **Integration with booking system** for availability tracking
- [ ] **Advanced pricing algorithms** (demand-based, competitor analysis)
- [ ] **Image optimization** and CDN integration
- [ ] **3D tours** and virtual reality support
- [ ] **AI-powered amenity suggestions**
- [ ] **Bulk operations** for apartment management
- [ ] **Analytics dashboard** integration
- [ ] **Real-time availability** updates via WebSocket
- [ ] **Multi-language** amenity descriptions
- [ ] **Custom amenity** categories per property

## Dependencies

- **TypeORM**: Database ORM
- **NestJS**: Framework
- **class-validator**: DTO validation
- **Swagger**: API documentation
- **Multer**: File upload handling (for media)

This comprehensive apartment management system provides a solid foundation for property rental applications with full-featured apartment management, dynamic pricing, availability tracking, and rich media support.
