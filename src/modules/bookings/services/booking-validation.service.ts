import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Apartment } from '../../apartments/entities/apartment.entity';
import { CreateBookingDto } from '../dto';
import { AvailabilityService } from './availability.service';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  calculatedPricing?: {
    basePrice: number;
    extraGuestFees: number;
    serviceCharges: number;
    taxAmount: number;
    totalAmount: number;
    nights: number;
  };
}

@Injectable()
export class BookingValidationService {
  constructor(
    @InjectRepository(Apartment)
    private apartmentRepository: Repository<Apartment>,
    private availabilityService: AvailabilityService,
  ) {}

  async validateBooking(dto: CreateBookingDto): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // 1. Validate apartment exists and is active
      const apartment = await this.apartmentRepository.findOne({
        where: { id: dto.apartmentId },
        relations: ['amenities'],
      });

      if (!apartment) {
        errors.push('Apartment not found');
        return { isValid: false, errors, warnings };
      }

      if (!apartment.isActive) {
        errors.push('Apartment is not available for booking');
      }

      // 2. Validate dates
      this.validateDates(dto, errors, warnings);

      // 5. Check availability
      const availabilityResult =
        await this.availabilityService.checkAvailability({
          apartmentId: dto.apartmentId,
          checkInDate: dto.checkInDate,
          checkOutDate: dto.checkOutDate,
          numberOfGuests: dto.numberOfGuests,
        });

      if (!availabilityResult.isAvailable) {
        errors.push('Apartment is not available for the selected dates');
      }

      // 4. Validate guest capacity
      this.validateGuestCapacity(apartment, dto, errors, warnings);

      // 5. Validate minimum/maximum stay requirements
      this.validateStayRequirements(apartment, dto, errors, warnings);

      // 6. Calculate pricing
      const calculatedPricing = this.calculatePricing(apartment, dto);

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        calculatedPricing,
      };
    } catch (error) {
      errors.push('Validation failed: ' + error.message);
      return { isValid: false, errors, warnings };
    }
  }

  async validateBulkBooking(
    dtos: CreateBookingDto[],
  ): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];

    for (const dto of dtos) {
      const result = await this.validateBooking(dto);
      results.push(result);
    }

    return results;
  }

  private validateDates(
    dto: CreateBookingDto,
    errors: string[],
    warnings: string[],
  ): void {
    const checkIn = new Date(dto.checkInDate);
    const checkOut = new Date(dto.checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if dates are in the past
    if (checkIn < today) {
      errors.push('Check-in date cannot be in the past');
    }

    if (checkOut <= checkIn) {
      errors.push('Check-out date must be after check-in date');
    }

    // Check for same-day bookings
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (checkIn < tomorrow) {
      warnings.push('Same-day booking may require special approval');
    }

    // Check for far future bookings
    const maxAdvanceBooking = new Date(today);
    maxAdvanceBooking.setFullYear(maxAdvanceBooking.getFullYear() + 1);

    if (checkIn > maxAdvanceBooking) {
      warnings.push('Booking is more than 1 year in advance');
    }

    // Validate booking duration
    const nights = this.calculateNights(checkIn, checkOut);
    if (nights > 365) {
      errors.push('Maximum stay duration is 365 days');
    }
  }

  private validateGuestCapacity(
    apartment: Apartment,
    dto: CreateBookingDto,
    errors: string[],
    warnings: string[],
  ): void {
    const maxCapacity = apartment.maxGuests || apartment.maxOccupancy;

    if (dto.numberOfGuests > maxCapacity) {
      errors.push(
        `Number of guests (${dto.numberOfGuests}) exceeds apartment capacity (${maxCapacity})`,
      );
    }

    // Warning for near-capacity bookings
    if (dto.numberOfGuests === maxCapacity) {
      warnings.push('Booking is at maximum capacity');
    }

    // Check minimum occupancy (assume 1 as default)
    const minOccupancy = 1;
    if (dto.numberOfGuests < minOccupancy) {
      warnings.push(
        `Booking below recommended minimum occupancy (${minOccupancy} guests)`,
      );
    }
  }

  private validateStayRequirements(
    apartment: Apartment,
    dto: CreateBookingDto,
    errors: string[],
    warnings: string[],
  ): void {
    const nights = this.calculateNights(
      new Date(dto.checkInDate),
      new Date(dto.checkOutDate),
    );

    // Basic validation - these properties would need to be added to the entity later
    // For now, we'll skip these validations or use default values

    // Check for very short stays
    if (nights < 1) {
      errors.push('Minimum stay is 1 night');
    }

    // Check for very long stays
    if (nights > 365) {
      errors.push('Maximum stay allowed is 365 nights');
    }

    // Weekend validation - simplified
    const checkIn = new Date(dto.checkInDate);
    const isWeekend = checkIn.getDay() === 5 || checkIn.getDay() === 6;

    if (isWeekend && nights < 2) {
      warnings.push('Weekend bookings typically require minimum 2 nights');
    }
  }

  private calculatePricing(apartment: Apartment, dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkInDate);
    const checkOut = new Date(dto.checkOutDate);
    const nights = this.calculateNights(checkIn, checkOut);

    // Base price calculation
    let basePrice = apartment.pricePerNight * nights;

    // Weekend/seasonal pricing adjustments (simplified)
    let weekendNights = 0;
    const currentDate = new Date(checkIn);

    while (currentDate < checkOut) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek === 5 || dayOfWeek === 6) {
        // Friday or Saturday
        weekendNights++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // For now, use regular price (weekend pricing would be added later)
    basePrice = apartment.pricePerNight * nights;

    // Extra guest fees
    let extraGuestFees = 0;
    const maxCapacity = apartment.maxGuests || apartment.maxOccupancy;
    const includedGuests = maxCapacity; // Assume all guests are included for now

    if (dto.numberOfGuests > includedGuests) {
      const extraGuests = dto.numberOfGuests - includedGuests;
      extraGuestFees = extraGuests * (apartment.extraGuestFee || 0) * nights;
    }

    // Service charges (simplified - would be configurable)
    const serviceCharges = 0; // Would be apartment.cleaningFee when property exists

    // Tax calculation (assume 10% tax rate)
    const taxRate = 0.1;
    const subtotal = basePrice + extraGuestFees + serviceCharges;
    const taxAmount = subtotal * taxRate;

    // Total amount
    const totalAmount = subtotal + taxAmount;

    return {
      basePrice,
      extraGuestFees,
      serviceCharges,
      taxAmount,
      totalAmount,
      nights,
    };
  }

  private calculateNights(checkIn: Date, checkOut: Date): number {
    const timeDifference = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(timeDifference / (1000 * 3600 * 24));
  }

  async validateBookingModification(
    _bookingId: string,
    _updateDto: Partial<CreateBookingDto>,
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Add specific validation logic for booking modifications
    // This would include checking cancellation policies, modification deadlines, etc.

    warnings.push('Booking modifications may incur additional fees');

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
