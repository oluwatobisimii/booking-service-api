import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import {
  ApartmentPricing,
  PricingType,
  SeasonType,
} from '../entities/apartment-pricing.entity';
import { Apartment } from '../entities/apartment.entity';
import { CreatePricingDto, UpdatePricingDto } from '../dto/pricing.dto';

export interface PriceCalculationResult {
  basePrice: number;
  finalPrice: number;
  discountAmount: number;
  discountPercentage: number;
  appliedRule?: ApartmentPricing;
}

@Injectable()
export class PricingService {
  constructor(
    @InjectRepository(ApartmentPricing)
    private readonly pricingRepository: Repository<ApartmentPricing>,
    @InjectRepository(Apartment)
    private readonly apartmentRepository: Repository<Apartment>,
  ) {}

  /**
   * Create a new pricing rule
   */
  async create(
    apartmentId: string,
    createPricingDto: CreatePricingDto,
  ): Promise<ApartmentPricing> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    const pricing = this.pricingRepository.create({
      ...createPricingDto,
      apartmentId,
    });

    // Calculate final price
    if (createPricingDto.discountPercentage) {
      pricing.finalPrice =
        pricing.basePrice * (1 - pricing.discountPercentage / 100);
    } else {
      pricing.finalPrice = pricing.basePrice;
    }

    return this.pricingRepository.save(pricing);
  }

  /**
   * Get all pricing rules for an apartment
   */
  async findByApartment(apartmentId: string): Promise<ApartmentPricing[]> {
    return this.pricingRepository.find({
      where: { apartmentId, isActive: true },
      order: { priority: 'DESC', createdAt: 'ASC' },
    });
  }

  /**
   * Get pricing rule by ID
   */
  async findOne(id: string): Promise<ApartmentPricing> {
    const pricing = await this.pricingRepository.findOne({
      where: { id },
      relations: ['apartment'],
    });

    if (!pricing) {
      throw new NotFoundException('Pricing rule not found');
    }

    return pricing;
  }

  /**
   * Update pricing rule
   */
  async update(
    id: string,
    updatePricingDto: UpdatePricingDto,
  ): Promise<ApartmentPricing> {
    const pricing = await this.findOne(id);

    Object.assign(pricing, updatePricingDto);

    // Recalculate final price if base price or discount changed
    if (updatePricingDto.basePrice || updatePricingDto.discountPercentage) {
      const basePrice = updatePricingDto.basePrice || pricing.basePrice;
      const discountPercentage =
        updatePricingDto.discountPercentage !== undefined
          ? updatePricingDto.discountPercentage
          : pricing.discountPercentage;

      pricing.finalPrice = basePrice * (1 - discountPercentage / 100);
    }

    return this.pricingRepository.save(pricing);
  }

  /**
   * Delete pricing rule
   */
  async remove(id: string): Promise<void> {
    const result = await this.pricingRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Pricing rule not found');
    }
  }

  /**
   * Calculate price for a specific date
   */
  async calculatePrice(
    apartmentId: string,
    date: Date,
    type: PricingType = PricingType.DAILY,
  ): Promise<PriceCalculationResult> {
    // Get apartment base price
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });

    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    let basePrice = apartment.pricePerNight;
    if (type === PricingType.WEEKLY) {
      basePrice = apartment.pricePerWeek || apartment.pricePerNight * 7;
    } else if (type === PricingType.MONTHLY) {
      basePrice = apartment.pricePerMonth || apartment.pricePerNight * 30;
    }

    // Find applicable pricing rules
    const applicableRules = await this.pricingRepository.find({
      where: [
        {
          apartmentId,
          type,
          isActive: true,
          startDate: LessThanOrEqual(date),
          endDate: MoreThanOrEqual(date),
        },
        {
          apartmentId,
          type,
          isActive: true,
          startDate: null,
          endDate: null,
        },
      ],
      order: { priority: 'DESC', createdAt: 'ASC' },
    });

    let appliedRule: ApartmentPricing | undefined;
    let finalPrice = basePrice;
    let discountPercentage = 0;

    if (applicableRules.length > 0) {
      appliedRule = applicableRules[0]; // Highest priority rule
      basePrice = appliedRule.basePrice;
      discountPercentage = appliedRule.discountPercentage;
      finalPrice = appliedRule.finalPrice || basePrice;
    }

    const discountAmount = basePrice - finalPrice;

    return {
      basePrice,
      finalPrice,
      discountAmount,
      discountPercentage,
      appliedRule,
    };
  }

  /**
   * Calculate price for a date range
   */
  async calculateRangePrice(
    apartmentId: string,
    startDate: Date,
    endDate: Date,
    type: PricingType = PricingType.DAILY,
  ): Promise<{
    totalPrice: number;
    averagePrice: number;
    days: number;
    breakdown: PriceCalculationResult[];
  }> {
    const breakdown: PriceCalculationResult[] = [];
    let totalPrice = 0;
    let days = 0;

    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dayPrice = await this.calculatePrice(
        apartmentId,
        currentDate,
        type,
      );
      breakdown.push(dayPrice);
      totalPrice += dayPrice.finalPrice;
      days++;
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
      totalPrice,
      averagePrice: days > 0 ? totalPrice / days : 0,
      days,
      breakdown,
    };
  }

  /**
   * Get seasonal pricing for an apartment
   */
  async getSeasonalPricing(apartmentId: string): Promise<ApartmentPricing[]> {
    return this.pricingRepository.find({
      where: {
        apartmentId,
        type: PricingType.SEASONAL,
        isActive: true,
      },
      order: { seasonType: 'ASC' },
    });
  }

  /**
   * Create seasonal pricing
   */
  async createSeasonalPricing(
    apartmentId: string,
    seasonType: SeasonType,
    basePrice: number,
    startDate: Date,
    endDate: Date,
    discountPercentage = 0,
  ): Promise<ApartmentPricing> {
    return this.create(apartmentId, {
      type: PricingType.SEASONAL,
      seasonType,
      basePrice,
      startDate,
      endDate,
      discountPercentage,
      description: `${seasonType} season pricing`,
    });
  }

  /**
   * Get pricing statistics for an apartment
   */
  async getPricingStats(apartmentId: string) {
    const pricingRules = await this.findByApartment(apartmentId);

    const stats = {
      totalRules: pricingRules.length,
      averageBasePrice: 0,
      averageDiscount: 0,
      priceRange: { min: 0, max: 0 },
      rulesByType: {} as Record<PricingType, number>,
    };

    if (pricingRules.length > 0) {
      const basePrices = pricingRules.map((rule) => rule.basePrice);
      const discounts = pricingRules.map((rule) => rule.discountPercentage);

      stats.averageBasePrice =
        basePrices.reduce((sum, price) => sum + price, 0) / basePrices.length;
      stats.averageDiscount =
        discounts.reduce((sum, discount) => sum + discount, 0) /
        discounts.length;
      stats.priceRange.min = Math.min(...basePrices);
      stats.priceRange.max = Math.max(...basePrices);

      // Count rules by type
      pricingRules.forEach((rule) => {
        stats.rulesByType[rule.type] = (stats.rulesByType[rule.type] || 0) + 1;
      });
    }

    return stats;
  }
}
