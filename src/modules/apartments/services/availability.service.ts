import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import {
  ApartmentAvailability,
  AvailabilityStatus,
} from '../entities/apartment-availability.entity';
import { Apartment } from '../entities/apartment.entity';
import {
  CreateAvailabilityDto,
  UpdateAvailabilityDto,
  BulkAvailabilityDto,
} from '../dto/availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(ApartmentAvailability)
    private readonly availabilityRepository: Repository<ApartmentAvailability>,
    @InjectRepository(Apartment)
    private readonly apartmentRepository: Repository<Apartment>,
  ) {}

  /**
   * Create availability for a specific date
   */
  async create(
    apartmentId: string,
    createAvailabilityDto: CreateAvailabilityDto,
  ): Promise<ApartmentAvailability> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    // Check if availability already exists for this date
    const existingAvailability = await this.availabilityRepository.findOne({
      where: {
        apartmentId,
        date: createAvailabilityDto.date,
      },
    });

    if (existingAvailability) {
      throw new ConflictException('Availability already exists for this date');
    }

    const availability = this.availabilityRepository.create({
      ...createAvailabilityDto,
      apartmentId,
    });

    return this.availabilityRepository.save(availability);
  }

  /**
   * Get availability for an apartment within a date range
   */
  async findByDateRange(
    apartmentId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<ApartmentAvailability[]> {
    return this.availabilityRepository.find({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        isActive: true,
      },
      order: { date: 'ASC' },
    });
  }

  /**
   * Get availability for a specific date
   */
  async findByDate(
    apartmentId: string,
    date: Date,
  ): Promise<ApartmentAvailability | null> {
    return this.availabilityRepository.findOne({
      where: {
        apartmentId,
        date,
        isActive: true,
      },
    });
  }

  /**
   * Update availability for a specific date
   */
  async update(
    apartmentId: string,
    date: Date,
    updateAvailabilityDto: UpdateAvailabilityDto,
  ): Promise<ApartmentAvailability> {
    const availability = await this.availabilityRepository.findOne({
      where: { apartmentId, date },
    });

    if (!availability) {
      throw new NotFoundException('Availability not found for this date');
    }

    Object.assign(availability, updateAvailabilityDto);
    return this.availabilityRepository.save(availability);
  }

  /**
   * Delete availability for a specific date
   */
  async remove(apartmentId: string, date: Date): Promise<void> {
    const result = await this.availabilityRepository.delete({
      apartmentId,
      date,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Availability not found for this date');
    }
  }

  /**
   * Bulk create/update availability for a date range
   */
  async bulkUpdate(
    apartmentId: string,
    bulkAvailabilityDto: BulkAvailabilityDto,
  ): Promise<ApartmentAvailability[]> {
    const { startDate, endDate, ...availabilityData } = bulkAvailabilityDto;

    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    const availabilities: ApartmentAvailability[] = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const date = new Date(dateStr);

      // Check if availability exists
      let availability = await this.availabilityRepository.findOne({
        where: { apartmentId, date },
      });

      if (availability) {
        // Update existing
        Object.assign(availability, availabilityData);
      } else {
        // Create new
        availability = this.availabilityRepository.create({
          ...availabilityData,
          apartmentId,
          date,
        });
      }

      availabilities.push(await this.availabilityRepository.save(availability));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return availabilities;
  }

  /**
   * Check if apartment is available for a date range
   */
  async isAvailable(
    apartmentId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<boolean> {
    const blockedDates = await this.availabilityRepository.count({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        status: AvailabilityStatus.BLOCKED,
        isActive: true,
      },
    });

    return blockedDates === 0;
  }

  /**
   * Get apartment calendar for a month
   */
  async getMonthlyCalendar(
    apartmentId: string,
    year: number,
    month: number,
  ): Promise<ApartmentAvailability[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    return this.findByDateRange(apartmentId, startDate, endDate);
  }

  /**
   * Block dates for maintenance or other reasons
   */
  async blockDates(
    apartmentId: string,
    startDate: Date,
    endDate: Date,
    reason?: string,
  ): Promise<ApartmentAvailability[]> {
    return this.bulkUpdate(apartmentId, {
      startDate,
      endDate,
      status: AvailabilityStatus.BLOCKED,
      notes: reason,
    });
  }

  /**
   * Get statistics for apartment availability
   */
  async getAvailabilityStats(apartmentId: string, year: number) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const totalDays = await this.availabilityRepository.count({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        isActive: true,
      },
    });

    const availableDays = await this.availabilityRepository.count({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        status: AvailabilityStatus.AVAILABLE,
        isActive: true,
      },
    });

    const blockedDays = await this.availabilityRepository.count({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        status: AvailabilityStatus.BLOCKED,
        isActive: true,
      },
    });

    const reservedDays = await this.availabilityRepository.count({
      where: {
        apartmentId,
        date: Between(startDate, endDate),
        status: AvailabilityStatus.RESERVED,
        isActive: true,
      },
    });

    return {
      totalDays,
      availableDays,
      blockedDays,
      reservedDays,
      occupancyRate: totalDays > 0 ? (reservedDays / totalDays) * 100 : 0,
    };
  }
}
