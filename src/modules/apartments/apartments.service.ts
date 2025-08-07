import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Apartment,
  ApartmentImage,
  ApartmentVideo,
  ApartmentAmenity,
} from './entities';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';
import { ApartmentStatus, ApartmentType } from '../../common/enums';

export interface ApartmentSearchFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApartmentStatus;
  type?: ApartmentType;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  amenities?: string;
}

@Injectable()
export class ApartmentsService {
  constructor(
    @InjectRepository(Apartment)
    private apartmentRepository: Repository<Apartment>,
    @InjectRepository(ApartmentImage)
    private apartmentImageRepository: Repository<ApartmentImage>,
    @InjectRepository(ApartmentVideo)
    private apartmentVideoRepository: Repository<ApartmentVideo>,
    @InjectRepository(ApartmentAmenity)
    private apartmentAmenityRepository: Repository<ApartmentAmenity>,
  ) {}

  async create(createApartmentDto: CreateApartmentDto): Promise<Apartment> {
    const apartment = this.apartmentRepository.create(createApartmentDto);
    return await this.apartmentRepository.save(apartment);
  }

  async findAll(filters: ApartmentSearchFilters = {}): Promise<{
    data: Apartment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      type,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
    } = filters;

    const queryBuilder = this.apartmentRepository
      .createQueryBuilder('apartment')
      .leftJoinAndSelect('apartment.apartmentImages', 'images')
      .leftJoinAndSelect('apartment.videos', 'videos')
      .leftJoinAndSelect('apartment.apartmentAmenities', 'amenities')
      .where('apartment.isActive = :isActive', { isActive: true });

    if (search) {
      queryBuilder.andWhere(
        '(apartment.name ILIKE :search OR apartment.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      queryBuilder.andWhere('apartment.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('apartment.type = :type', { type });
    }

    if (minPrice) {
      queryBuilder.andWhere('apartment.pricePerNight >= :minPrice', {
        minPrice,
      });
    }

    if (maxPrice) {
      queryBuilder.andWhere('apartment.pricePerNight <= :maxPrice', {
        maxPrice,
      });
    }

    if (bedrooms) {
      queryBuilder.andWhere('apartment.bedrooms = :bedrooms', { bedrooms });
    }

    if (bathrooms) {
      queryBuilder.andWhere('apartment.bathrooms = :bathrooms', { bathrooms });
    }

    const total = await queryBuilder.getCount();
    const totalPages = Math.ceil(total / limit);

    const data = await queryBuilder
      .orderBy('apartment.priority', 'DESC')
      .addOrderBy('apartment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Apartment> {
    const apartment = await this.apartmentRepository.findOne({
      where: { id },
      relations: ['apartmentImages', 'videos', 'apartmentAmenities'],
    });

    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    return apartment;
  }

  async getSummary(id: string): Promise<Partial<Apartment>> {
    const apartment = await this.apartmentRepository.findOne({
      where: { id },
      select: [
        'id',
        'name',
        'shortDescription',
        'type',
        'status',
        'pricePerNight',
        'bedrooms',
        'bathrooms',
        'maxOccupancy',
        'isAvailable',
        'isActive',
      ],
    });

    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    return apartment;
  }

  async getFeatured(limit = 6): Promise<Apartment[]> {
    return this.apartmentRepository.find({
      where: { isActive: true, isAvailable: true },
      relations: ['apartmentImages'],
      order: { priority: 'DESC', createdAt: 'DESC' },
      take: limit,
    });
  }

  async search(searchParams: ApartmentSearchFilters): Promise<{
    data: Apartment[];
    total: number;
    filters: any;
  }> {
    const {
      checkIn,
      checkOut,
      guests,
      amenities,
      page = 1,
      limit = 10,
    } = searchParams;

    const queryBuilder = this.apartmentRepository
      .createQueryBuilder('apartment')
      .leftJoinAndSelect('apartment.apartmentImages', 'images')
      .leftJoinAndSelect('apartment.apartmentAmenities', 'apartmentAmenities')
      .where('apartment.isActive = :isActive', { isActive: true })
      .andWhere('apartment.isAvailable = :isAvailable', { isAvailable: true });

    if (guests) {
      queryBuilder.andWhere('apartment.maxOccupancy >= :guests', { guests });
    }

    if (amenities) {
      const amenityList = amenities.split(',').map((a) => a.trim());
      queryBuilder.andWhere('apartmentAmenities.name IN (:...amenityList)', {
        amenityList,
      });
    }

    // Add availability check if dates provided
    if (checkIn && checkOut) {
      // This would need integration with availability service
      // For now, we'll just add a comment
      // TODO: Add availability check
    }

    const total = await queryBuilder.getCount();

    const data = await queryBuilder
      .orderBy('apartment.priority', 'DESC')
      .addOrderBy('apartment.pricePerNight', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      total,
      filters: {
        checkIn,
        checkOut,
        guests,
        amenities: amenities ? amenities.split(',') : [],
      },
    };
  }

  async getStats(): Promise<{
    total: number;
    active: number;
    available: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    averagePrice: number;
    priceRange: { min: number; max: number };
  }> {
    const total = await this.apartmentRepository.count();
    const active = await this.apartmentRepository.count({
      where: { isActive: true },
    });
    const available = await this.apartmentRepository.count({
      where: { isActive: true, isAvailable: true },
    });

    const byTypeQuery = await this.apartmentRepository
      .createQueryBuilder('apartment')
      .select('apartment.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('apartment.isActive = :isActive', { isActive: true })
      .groupBy('apartment.type')
      .getRawMany();

    const byType = byTypeQuery.reduce(
      (acc, item) => {
        acc[item.type] = parseInt(item.count);
        return acc;
      },
      {} as Record<string, number>,
    );

    const byStatusQuery = await this.apartmentRepository
      .createQueryBuilder('apartment')
      .select('apartment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('apartment.status')
      .getRawMany();

    const byStatus = byStatusQuery.reduce(
      (acc, item) => {
        acc[item.status] = parseInt(item.count);
        return acc;
      },
      {} as Record<string, number>,
    );

    const priceStats = await this.apartmentRepository
      .createQueryBuilder('apartment')
      .select('AVG(apartment.pricePerNight)', 'average')
      .addSelect('MIN(apartment.pricePerNight)', 'min')
      .addSelect('MAX(apartment.pricePerNight)', 'max')
      .where('apartment.isActive = :isActive', { isActive: true })
      .getRawOne();

    return {
      total,
      active,
      available,
      byType,
      byStatus,
      averagePrice: parseFloat(priceStats?.average || '0'),
      priceRange: {
        min: parseFloat(priceStats?.min || '0'),
        max: parseFloat(priceStats?.max || '0'),
      },
    };
  }

  async duplicate(id: string): Promise<Apartment> {
    const originalApartment = await this.findOne(id);

    const newApartment = this.apartmentRepository.create({
      name: `${originalApartment.name} (Copy)`,
      description: originalApartment.description,
      shortDescription: originalApartment.shortDescription,
      type: originalApartment.type,
      maxOccupancy: originalApartment.maxOccupancy,
      bedrooms: originalApartment.bedrooms,
      bathrooms: originalApartment.bathrooms,
      area: originalApartment.area,
      floor: originalApartment.floor,
      apartmentNumber: originalApartment.apartmentNumber,
      pricePerNight: originalApartment.pricePerNight,
      pricePerWeek: originalApartment.pricePerWeek,
      pricePerMonth: originalApartment.pricePerMonth,
      securityDeposit: originalApartment.securityDeposit,
      extraGuestFee: originalApartment.extraGuestFee,
      features: originalApartment.features,
      petsAllowed: originalApartment.petsAllowed,
      smokingAllowed: originalApartment.smokingAllowed,
      partiesAllowed: originalApartment.partiesAllowed,
      checkInTime: originalApartment.checkInTime,
      checkOutTime: originalApartment.checkOutTime,
      maxGuests: originalApartment.maxGuests,
      size: originalApartment.size,
      amenities: originalApartment.amenities,
      images: originalApartment.images,
      address: originalApartment.address,
      latitude: originalApartment.latitude,
      longitude: originalApartment.longitude,
    });

    return this.apartmentRepository.save(newApartment);
  }

  async toggleStatus(id: string): Promise<Apartment> {
    const apartment = await this.findOne(id);
    apartment.isActive = !apartment.isActive;
    return this.apartmentRepository.save(apartment);
  }

  async toggleAvailability(id: string): Promise<Apartment> {
    const apartment = await this.findOne(id);
    apartment.isAvailable = !apartment.isAvailable;
    return this.apartmentRepository.save(apartment);
  }

  async update(
    id: string,
    updateApartmentDto: UpdateApartmentDto,
  ): Promise<Apartment> {
    await this.apartmentRepository.update(id, updateApartmentDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const apartment = await this.findOne(id);
    await this.apartmentRepository.remove(apartment);
  }

  // Legacy methods for backward compatibility
  async addImage(apartmentId: string, imageData: any): Promise<ApartmentImage> {
    const apartment = await this.findOne(apartmentId);
    const image = this.apartmentImageRepository.create({
      url: imageData.url || '',
      caption: imageData.caption || '',
      apartment,
    });
    const savedImage = await this.apartmentImageRepository.save(image);
    return Array.isArray(savedImage) ? savedImage[0] : savedImage;
  }

  async addVideo(apartmentId: string, videoData: any): Promise<ApartmentVideo> {
    const apartment = await this.findOne(apartmentId);
    const video = this.apartmentVideoRepository.create({
      url: videoData.url || '',
      title: videoData.title || '',
      apartment,
    });
    const savedVideo = await this.apartmentVideoRepository.save(video);
    return Array.isArray(savedVideo) ? savedVideo[0] : savedVideo;
  }

  async addAmenity(
    apartmentId: string,
    amenityData: any,
  ): Promise<ApartmentAmenity> {
    const apartment = await this.findOne(apartmentId);
    const amenity = this.apartmentAmenityRepository.create({
      name: amenityData.name || '',
      icon: amenityData.icon || '',
      category: amenityData.category || '',
      apartment,
    });
    const savedAmenity = await this.apartmentAmenityRepository.save(amenity);
    return Array.isArray(savedAmenity) ? savedAmenity[0] : savedAmenity;
  }
}
