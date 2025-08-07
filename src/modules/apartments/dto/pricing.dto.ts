import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsBoolean,
  Min,
  Max,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PricingType, SeasonType } from '../entities/apartment-pricing.entity';

export class CreatePricingDto {
  @ApiProperty({
    enum: PricingType,
    example: PricingType.DAILY,
    description: 'Type of pricing rule',
  })
  @IsEnum(PricingType)
  type: PricingType;

  @ApiPropertyOptional({
    enum: SeasonType,
    example: SeasonType.HIGH,
    description: 'Season type for seasonal pricing',
  })
  @IsOptional()
  @IsEnum(SeasonType)
  seasonType?: SeasonType;

  @ApiProperty({
    example: 120.0,
    description: 'Base price per unit',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePrice: number;

  @ApiPropertyOptional({
    example: 10.0,
    description: 'Discount percentage',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ApiPropertyOptional({
    example: '2024-08-01',
    description: 'Start date for pricing rule',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({
    example: '2024-08-31',
    description: 'End date for pricing rule',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({
    example: 1,
    description: 'Minimum stay requirement',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  minimumStay?: number;

  @ApiPropertyOptional({
    example: 30,
    description: 'Maximum stay allowed',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  maximumStay?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Priority order (higher number = higher priority)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  priority?: number;

  @ApiPropertyOptional({
    example: 'Summer season pricing',
    description: 'Description of pricing rule',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether pricing rule is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePricingDto {
  @ApiPropertyOptional({
    enum: PricingType,
    example: PricingType.DAILY,
    description: 'Type of pricing rule',
  })
  @IsOptional()
  @IsEnum(PricingType)
  type?: PricingType;

  @ApiPropertyOptional({
    enum: SeasonType,
    example: SeasonType.HIGH,
    description: 'Season type for seasonal pricing',
  })
  @IsOptional()
  @IsEnum(SeasonType)
  seasonType?: SeasonType;

  @ApiPropertyOptional({
    example: 120.0,
    description: 'Base price per unit',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePrice?: number;

  @ApiPropertyOptional({
    example: 10.0,
    description: 'Discount percentage',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ApiPropertyOptional({
    example: '2024-08-01',
    description: 'Start date for pricing rule',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({
    example: '2024-08-31',
    description: 'End date for pricing rule',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({
    example: 1,
    description: 'Minimum stay requirement',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  minimumStay?: number;

  @ApiPropertyOptional({
    example: 30,
    description: 'Maximum stay allowed',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  maximumStay?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Priority order (higher number = higher priority)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  priority?: number;

  @ApiPropertyOptional({
    example: 'Summer season pricing',
    description: 'Description of pricing rule',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether pricing rule is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
