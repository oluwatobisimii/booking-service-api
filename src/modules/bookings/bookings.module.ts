import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking, BookingService } from './entities';
import { Apartment } from '../apartments/entities/apartment.entity';
import { BookingsController } from './bookings.controller';
import {
  BookingAvailabilityController,
  AdminBookingsController,
} from './controllers';
import { BookingsService } from './bookings.service';
import {
  AvailabilityService,
  BookingValidationService,
  BookingAnalyticsService,
} from './services';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, BookingService, Apartment])],
  controllers: [
    BookingsController,
    BookingAvailabilityController,
    AdminBookingsController,
  ],
  providers: [
    BookingsService,
    AvailabilityService,
    BookingValidationService,
    BookingAnalyticsService,
  ],
  exports: [
    BookingsService,
    AvailabilityService,
    BookingValidationService,
    BookingAnalyticsService,
  ],
})
export class BookingsModule {}
