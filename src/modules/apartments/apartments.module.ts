import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Apartment,
  ApartmentImage,
  ApartmentVideo,
  ApartmentAmenity,
  ApartmentAvailability,
  ApartmentPricing,
  Amenity,
} from './entities';
import { ApartmentsController } from './apartments.controller';
import { ApartmentsService } from './apartments.service';

// New controllers
import { ApartmentAvailabilityController } from './controllers/apartment-availability.controller';
import { ApartmentMediaController } from './controllers/apartment-media.controller';
import { ApartmentPricingController } from './controllers/apartment-pricing.controller';
import {
  AmenitiesController,
  ApartmentAmenitiesController,
} from './controllers/amenities.controller';

// New services
import { AvailabilityService } from './services/availability.service';
import { ApartmentMediaService } from './services/apartment-media.service';
import { PricingService } from './services/pricing.service';
import { AmenitiesService } from './services/amenities.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Apartment,
      ApartmentImage,
      ApartmentVideo,
      ApartmentAmenity,
      ApartmentAvailability,
      ApartmentPricing,
      Amenity,
    ]),
  ],
  controllers: [
    ApartmentsController,
    ApartmentAvailabilityController,
    ApartmentMediaController,
    ApartmentPricingController,
    AmenitiesController,
    ApartmentAmenitiesController,
  ],
  providers: [
    ApartmentsService,
    AvailabilityService,
    ApartmentMediaService,
    PricingService,
    AmenitiesService,
  ],
  exports: [
    ApartmentsService,
    AvailabilityService,
    ApartmentMediaService,
    PricingService,
    AmenitiesService,
  ],
})
export class ApartmentsModule {}
