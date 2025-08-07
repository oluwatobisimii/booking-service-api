import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingService } from './entities';
import { CreateBookingDto, UpdateBookingDto, BookingQueryDto } from './dto';
import { BookingValidationService, AvailabilityService } from './services';
import { BookingStatus, PaymentStatus } from '../../common/enums';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(BookingService)
    private bookingServiceRepository: Repository<BookingService>,
    private validationService: BookingValidationService,
    private availabilityService: AvailabilityService,
  ) {}

  async create(createBookingDto: any): Promise<Booking> {
    const booking = this.bookingRepository.create(createBookingDto);
    const savedBooking = await this.bookingRepository.save(booking);
    return Array.isArray(savedBooking) ? savedBooking[0] : savedBooking;
  }

  async createWithValidation(
    createBookingDto: CreateBookingDto,
  ): Promise<Booking> {
    // Validate the booking
    const validation =
      await this.validationService.validateBooking(createBookingDto);

    if (!validation.isValid) {
      throw new BadRequestException({
        message: 'Booking validation failed',
        errors: validation.errors,
        warnings: validation.warnings,
      });
    }

    // Generate booking code
    const bookingCode = await this.generateBookingCode();

    // Calculate pricing
    const pricing = validation.calculatedPricing;

    const bookingData = {
      ...createBookingDto,
      bookingCode,
      basePrice: pricing?.basePrice || 0,
      extraGuestFees: pricing?.extraGuestFees || 0,
      serviceCharges: pricing?.serviceCharges || 0,
      taxAmount: pricing?.taxAmount || 0,
      totalAmount: pricing?.totalAmount || 0,
      nights: pricing?.nights || 0,
    };

    const booking = this.bookingRepository.create(bookingData);
    return await this.bookingRepository.save(booking);
  }

  async findAll(): Promise<Booking[]> {
    return await this.bookingRepository.find({
      relations: ['guest', 'apartment', 'services'],
    });
  }

  async findAllWithFilters(
    query: BookingQueryDto,
  ): Promise<PaginatedResponseDto<Booking>> {
    const {
      page = 1,
      limit = 10,
      status,
      paymentStatus,
      checkInFrom,
      checkInTo,
      guestEmail,
      search,
    } = query;

    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.guest', 'guest')
      .leftJoinAndSelect('booking.apartment', 'apartment')
      .leftJoinAndSelect('booking.services', 'services');

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (paymentStatus) {
      queryBuilder.andWhere('booking.paymentStatus = :paymentStatus', {
        paymentStatus,
      });
    }

    if (checkInFrom) {
      queryBuilder.andWhere('booking.checkInDate >= :checkInFrom', {
        checkInFrom,
      });
    }

    if (checkInTo) {
      queryBuilder.andWhere('booking.checkInDate <= :checkInTo', { checkInTo });
    }

    if (guestEmail) {
      queryBuilder.andWhere('booking.guestEmail = :guestEmail', { guestEmail });
    }

    if (search) {
      queryBuilder.andWhere(
        '(booking.guestName ILIKE :search OR booking.bookingCode ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder
      .orderBy('booking.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, totalCount] = await queryBuilder.getManyAndCount();

    return new PaginatedResponseDto(items, totalCount, page, limit);
  }

  async findOne(id: string): Promise<Booking> {
    return await this.bookingRepository.findOne({
      where: { id },
      relations: ['guest', 'apartment', 'services'],
    });
  }

  async findOneWithAllDetails(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['guest', 'apartment', 'services'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async update(id: string, updateBookingDto: any): Promise<Booking> {
    await this.bookingRepository.update(id, updateBookingDto);
    return this.findOne(id);
  }

  async updateWithValidation(
    id: string,
    updateBookingDto: UpdateBookingDto,
  ): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    // Apply updates
    await this.bookingRepository.update(id, updateBookingDto);

    return this.findOneWithAllDetails(id);
  }

  async remove(id: string): Promise<void> {
    await this.bookingRepository.softDelete(id);
  }

  async cancel(id: string): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed booking');
    }

    await this.bookingRepository.update(id, {
      status: BookingStatus.CANCELLED,
      cancelledAt: new Date(),
    });

    return this.findOneWithAllDetails(id);
  }

  async confirm(id: string): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be confirmed');
    }

    await this.bookingRepository.update(id, {
      status: BookingStatus.CONFIRMED,
    });

    return this.findOneWithAllDetails(id);
  }

  async checkIn(id: string): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        'Only confirmed bookings can be checked in',
      );
    }

    const today = new Date();
    const checkInDate = new Date(booking.checkInDate);

    if (checkInDate > today) {
      throw new BadRequestException('Cannot check in before the check-in date');
    }

    await this.bookingRepository.update(id, {
      status: BookingStatus.CONFIRMED, // Keep confirmed until they check out
    });

    return this.findOneWithAllDetails(id);
  }

  async checkOut(id: string): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    await this.bookingRepository.update(id, {
      status: BookingStatus.COMPLETED,
      completedAt: new Date(),
    });

    return this.findOneWithAllDetails(id);
  }

  async complete(id: string): Promise<Booking> {
    const booking = await this.findOneWithAllDetails(id);

    await this.bookingRepository.update(id, {
      status: BookingStatus.COMPLETED,
      completedAt: new Date(),
      paymentStatus: PaymentStatus.PAID,
    });

    return this.findOneWithAllDetails(id);
  }

  async updateNotes(id: string, notes: string): Promise<Booking> {
    await this.bookingRepository.update(id, { notes });
    return this.findOneWithAllDetails(id);
  }

  async findByGuest(guestId: string): Promise<Booking[]> {
    return await this.bookingRepository.find({
      where: { guest: { id: guestId } },
      relations: ['apartment', 'services'],
    });
  }

  async findByApartment(apartmentId: string): Promise<Booking[]> {
    return await this.bookingRepository.find({
      where: { apartment: { id: apartmentId } },
      relations: ['guest', 'services'],
    });
  }

  private async generateBookingCode(): Promise<string> {
    const prefix = 'BK';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }
}
