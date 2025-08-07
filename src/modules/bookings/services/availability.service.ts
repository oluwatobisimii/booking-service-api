import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  Between,
  LessThanOrEqual,
  MoreThanOrEqual,
  Not,
} from 'typeorm';
import { Booking } from '../entities/booking.entity';
import { CheckAvailabilityDto, BulkAvailabilityDto } from '../dto';
import { BookingStatus } from '../../../common/enums';

export interface AvailabilityResult {
  apartmentId: string;
  isAvailable: boolean;
  conflictingBookings?: any[];
  totalNights?: number;
  suggestedDates?: {
    checkIn: Date;
    checkOut: Date;
  }[];
}

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async checkAvailability(
    dto: CheckAvailabilityDto,
  ): Promise<AvailabilityResult> {
    const { apartmentId, checkInDate, checkOutDate } = dto;

    // Validate dates
    this.validateDates(checkInDate, checkOutDate);

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Find conflicting bookings
    const conflictingBookings = await this.findConflictingBookings(
      apartmentId,
      checkIn,
      checkOut,
    );

    const isAvailable = conflictingBookings.length === 0;
    const totalNights = this.calculateNights(checkIn, checkOut);

    return {
      apartmentId,
      isAvailable,
      conflictingBookings: isAvailable ? undefined : conflictingBookings,
      totalNights,
      suggestedDates: isAvailable
        ? undefined
        : await this.getSuggestedDates(apartmentId, checkIn, checkOut),
    };
  }

  async checkBulkAvailability(
    dto: BulkAvailabilityDto,
  ): Promise<AvailabilityResult[]> {
    const { apartmentIds, checkInDate, checkOutDate } = dto;

    // Validate dates
    this.validateDates(checkInDate, checkOutDate);

    const results: AvailabilityResult[] = [];

    for (const apartmentId of apartmentIds) {
      const result = await this.checkAvailability({
        apartmentId,
        checkInDate,
        checkOutDate,
        numberOfGuests: dto.numberOfGuests,
      });
      results.push(result);
    }

    return results;
  }

  async getApartmentCalendar(
    apartmentId: string,
    startDate: Date,
    endDate: Date,
  ) {
    const bookings = await this.bookingRepository.find({
      where: {
        apartment: { id: apartmentId },
        status: Not(BookingStatus.CANCELLED),
        checkInDate: LessThanOrEqual(endDate),
        checkOutDate: MoreThanOrEqual(startDate),
      },
      select: ['id', 'checkInDate', 'checkOutDate', 'status', 'guestName'],
    });

    return this.generateCalendarData(startDate, endDate, bookings);
  }

  private async findConflictingBookings(
    apartmentId: string,
    checkIn: Date,
    checkOut: Date,
  ): Promise<any[]> {
    return await this.bookingRepository.find({
      where: [
        {
          apartment: { id: apartmentId },
          status: Not(BookingStatus.CANCELLED),
          checkInDate: Between(checkIn, checkOut),
        },
        {
          apartment: { id: apartmentId },
          status: Not(BookingStatus.CANCELLED),
          checkOutDate: Between(checkIn, checkOut),
        },
        {
          apartment: { id: apartmentId },
          status: Not(BookingStatus.CANCELLED),
          checkInDate: LessThanOrEqual(checkIn),
          checkOutDate: MoreThanOrEqual(checkOut),
        },
      ],
      select: ['id', 'checkInDate', 'checkOutDate', 'status'],
    });
  }

  private async getSuggestedDates(
    apartmentId: string,
    requestedCheckIn: Date,
    requestedCheckOut: Date,
  ): Promise<{ checkIn: Date; checkOut: Date }[]> {
    const suggestions: { checkIn: Date; checkOut: Date }[] = [];
    const requestedNights = this.calculateNights(
      requestedCheckIn,
      requestedCheckOut,
    );

    // Look for available dates 30 days before and after requested dates
    const searchStart = new Date(requestedCheckIn);
    searchStart.setDate(searchStart.getDate() - 30);

    const searchEnd = new Date(requestedCheckOut);
    searchEnd.setDate(searchEnd.getDate() + 30);

    // Get all bookings in the search range
    const bookings = await this.bookingRepository.find({
      where: {
        apartment: { id: apartmentId },
        status: Not(BookingStatus.CANCELLED),
        checkInDate: LessThanOrEqual(searchEnd),
        checkOutDate: MoreThanOrEqual(searchStart),
      },
      order: { checkInDate: 'ASC' },
      select: ['checkInDate', 'checkOutDate'],
    });

    // Find gaps between bookings that can accommodate the requested stay
    for (let i = 0; i < bookings.length - 1; i++) {
      const currentBookingEnd = new Date(bookings[i].checkOutDate);
      const nextBookingStart = new Date(bookings[i + 1].checkInDate);

      const daysBetween = this.calculateNights(
        currentBookingEnd,
        nextBookingStart,
      );

      if (daysBetween >= requestedNights) {
        const suggestedCheckOut = new Date(currentBookingEnd);
        suggestedCheckOut.setDate(
          suggestedCheckOut.getDate() + requestedNights,
        );

        if (suggestedCheckOut <= nextBookingStart) {
          suggestions.push({
            checkIn: new Date(currentBookingEnd),
            checkOut: suggestedCheckOut,
          });
        }
      }
    }

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }

  private validateDates(checkInDate: string, checkOutDate: string): void {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      throw new BadRequestException('Check-in date cannot be in the past');
    }

    if (checkOut <= checkIn) {
      throw new BadRequestException(
        'Check-out date must be after check-in date',
      );
    }

    const maxDays = 365; // Maximum stay duration
    const daysDifference = this.calculateNights(checkIn, checkOut);

    if (daysDifference > maxDays) {
      throw new BadRequestException(`Maximum stay duration is ${maxDays} days`);
    }
  }

  private calculateNights(checkIn: Date, checkOut: Date): number {
    const timeDifference = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(timeDifference / (1000 * 3600 * 24));
  }

  private generateCalendarData(
    startDate: Date,
    endDate: Date,
    bookings: any[],
  ) {
    const calendar = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayBookings = bookings.filter((booking) => {
        const bookingStart = new Date(booking.checkInDate);
        const bookingEnd = new Date(booking.checkOutDate);
        return currentDate >= bookingStart && currentDate < bookingEnd;
      });

      calendar.push({
        date: dateStr,
        isBooked: dayBookings.length > 0,
        bookings: dayBookings,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return calendar;
  }
}
