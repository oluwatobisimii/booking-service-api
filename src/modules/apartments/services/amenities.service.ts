import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Amenity, AmenityCategory } from '../entities/amenity.entity';
import { ApartmentAmenity } from '../entities/apartment-amenity.entity';
import { Apartment } from '../entities/apartment.entity';
import {
  CreateAmenityDto,
  UpdateAmenityDto,
  AssignAmenityDto,
  BulkAssignAmenitiesDto,
} from '../dto/amenity.dto';

@Injectable()
export class AmenitiesService {
  constructor(
    @InjectRepository(Amenity)
    private readonly amenityRepository: Repository<Amenity>,
    @InjectRepository(ApartmentAmenity)
    private readonly apartmentAmenityRepository: Repository<ApartmentAmenity>,
    @InjectRepository(Apartment)
    private readonly apartmentRepository: Repository<Apartment>,
  ) {}

  /**
   * Create a new amenity
   */
  async create(createAmenityDto: CreateAmenityDto): Promise<Amenity> {
    const amenity = this.amenityRepository.create(createAmenityDto);
    return this.amenityRepository.save(amenity);
  }

  /**
   * Get all amenities
   */
  async findAll(): Promise<Amenity[]> {
    return this.amenityRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Get amenities by category
   */
  async findByCategory(category: AmenityCategory): Promise<Amenity[]> {
    return this.amenityRepository.find({
      where: { category, isActive: true },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Get amenity by ID
   */
  async findOne(id: string): Promise<Amenity> {
    const amenity = await this.amenityRepository.findOne({
      where: { id },
    });

    if (!amenity) {
      throw new NotFoundException('Amenity not found');
    }

    return amenity;
  }

  /**
   * Update amenity
   */
  async update(
    id: string,
    updateAmenityDto: UpdateAmenityDto,
  ): Promise<Amenity> {
    const amenity = await this.findOne(id);
    Object.assign(amenity, updateAmenityDto);
    return this.amenityRepository.save(amenity);
  }

  /**
   * Delete amenity
   */
  async remove(id: string): Promise<void> {
    const result = await this.amenityRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Amenity not found');
    }
  }

  /**
   * Assign amenity to apartment
   */
  async assignToApartment(
    apartmentId: string,
    assignAmenityDto: AssignAmenityDto,
  ): Promise<ApartmentAmenity> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    // Check if amenity exists
    const amenity = await this.findOne(assignAmenityDto.amenityId);

    // Check if already assigned
    const existingAssignment = await this.apartmentAmenityRepository.findOne({
      where: {
        apartment: { id: apartmentId },
        name: amenity.name,
      },
    });

    if (existingAssignment) {
      return existingAssignment;
    }

    const apartmentAmenity = this.apartmentAmenityRepository.create({
      name: amenity.name,
      icon: amenity.icon,
      category: amenity.category,
      apartment,
    });

    return this.apartmentAmenityRepository.save(apartmentAmenity);
  }

  /**
   * Remove amenity from apartment
   */
  async removeFromApartment(
    apartmentId: string,
    amenityName: string,
  ): Promise<void> {
    const result = await this.apartmentAmenityRepository.delete({
      apartment: { id: apartmentId },
      name: amenityName,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Amenity assignment not found');
    }
  }

  /**
   * Get all amenities for an apartment
   */
  async getApartmentAmenities(
    apartmentId: string,
  ): Promise<ApartmentAmenity[]> {
    return this.apartmentAmenityRepository.find({
      where: { apartment: { id: apartmentId } },
      order: { name: 'ASC' },
    });
  }

  /**
   * Bulk assign amenities to apartment
   */
  async bulkAssignToApartment(
    apartmentId: string,
    bulkAssignDto: BulkAssignAmenitiesDto,
  ): Promise<ApartmentAmenity[]> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    const assignedAmenities: ApartmentAmenity[] = [];

    for (const amenityId of bulkAssignDto.amenityIds) {
      try {
        const assignment = await this.assignToApartment(apartmentId, {
          amenityId,
        });
        assignedAmenities.push(assignment);
      } catch (error) {
        // Continue with other amenities if one fails
        console.warn(`Failed to assign amenity ${amenityId}:`, error.message);
      }
    }

    return assignedAmenities;
  }

  /**
   * Replace all amenities for an apartment
   */
  async replaceApartmentAmenities(
    apartmentId: string,
    amenityIds: string[],
  ): Promise<ApartmentAmenity[]> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    // Remove all existing amenities
    await this.apartmentAmenityRepository.delete({
      apartment: { id: apartmentId },
    });

    // Add new amenities
    const newAssignments: ApartmentAmenity[] = [];
    for (const amenityId of amenityIds) {
      const amenity = await this.findOne(amenityId);
      const apartmentAmenity = this.apartmentAmenityRepository.create({
        name: amenity.name,
        icon: amenity.icon,
        category: amenity.category,
        apartment,
      });
      newAssignments.push(
        await this.apartmentAmenityRepository.save(apartmentAmenity),
      );
    }

    return newAssignments;
  }

  /**
   * Get amenities statistics
   */
  async getAmenitiesStats() {
    const total = await this.amenityRepository.count();
    const active = await this.amenityRepository.count({
      where: { isActive: true },
    });

    const byCategory = await this.amenityRepository
      .createQueryBuilder('amenity')
      .select('amenity.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .where('amenity.isActive = :isActive', { isActive: true })
      .groupBy('amenity.category')
      .getRawMany();

    const categoryStats = byCategory.reduce(
      (acc, item) => {
        acc[item.category] = parseInt(item.count);
        return acc;
      },
      {} as Record<AmenityCategory, number>,
    );

    return {
      total,
      active,
      inactive: total - active,
      byCategory: categoryStats,
    };
  }

  /**
   * Get most popular amenities
   */
  async getMostPopularAmenities(limit = 10): Promise<
    Array<{
      name: string;
      category: string;
      usageCount: number;
    }>
  > {
    const popularAmenities = await this.apartmentAmenityRepository
      .createQueryBuilder('aa')
      .select('aa.name', 'name')
      .addSelect('aa.category', 'category')
      .addSelect('COUNT(*)', 'usageCount')
      .groupBy('aa.name')
      .addGroupBy('aa.category')
      .orderBy('COUNT(*)', 'DESC')
      .limit(limit)
      .getRawMany();

    return popularAmenities.map((item) => ({
      name: item.name,
      category: item.category,
      usageCount: parseInt(item.usageCount),
    }));
  }

  /**
   * Search amenities
   */
  async searchAmenities(query: string): Promise<Amenity[]> {
    return this.amenityRepository
      .createQueryBuilder('amenity')
      .where(
        'amenity.isActive = :isActive AND (amenity.name ILIKE :query OR amenity.description ILIKE :query)',
        {
          isActive: true,
          query: `%${query}%`,
        },
      )
      .orderBy('amenity.sortOrder', 'ASC')
      .addOrderBy('amenity.name', 'ASC')
      .getMany();
  }
}
