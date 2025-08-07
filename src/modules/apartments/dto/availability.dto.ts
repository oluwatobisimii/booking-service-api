import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AvailabilityStatus } from '../entities/apartment-availability.entity';

export class CreateAvailabilityDto {
  @ApiProperty({ example: '2024-08-15', description: 'Date for availability' })
  @IsDate()
  @Type(() => Date)
  date: Date;

  @ApiProperty({
    enum: AvailabilityStatus,
    example: AvailabilityStatus.AVAILABLE,
    description: 'Availability status',
  })
  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;

  @ApiPropertyOptional({
    example: 150.0,
    description: 'Price override for this date',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceOverride?: number;

  @ApiPropertyOptional({ example: 1, description: 'Minimum stay requirement' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  minimumStay?: number;

  @ApiPropertyOptional({ example: 30, description: 'Maximum stay allowed' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  maximumStay?: number;

  @ApiPropertyOptional({
    example: 'Property under maintenance',
    description: 'Additional notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether availability is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAvailabilityDto {
  @ApiPropertyOptional({
    enum: AvailabilityStatus,
    example: AvailabilityStatus.AVAILABLE,
    description: 'Availability status',
  })
  @IsOptional()
  @IsEnum(AvailabilityStatus)
  status?: AvailabilityStatus;

  @ApiPropertyOptional({
    example: 150.0,
    description: 'Price override for this date',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceOverride?: number;

  @ApiPropertyOptional({ example: 1, description: 'Minimum stay requirement' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  minimumStay?: number;

  @ApiPropertyOptional({ example: 30, description: 'Maximum stay allowed' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  maximumStay?: number;

  @ApiPropertyOptional({
    example: 'Property under maintenance',
    description: 'Additional notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether availability is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class BulkAvailabilityDto {
  @ApiProperty({
    example: '2024-08-01',
    description: 'Start date for bulk operation',
  })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({
    example: '2024-08-31',
    description: 'End date for bulk operation',
  })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({
    enum: AvailabilityStatus,
    example: AvailabilityStatus.AVAILABLE,
    description: 'Availability status',
  })
  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;

  @ApiPropertyOptional({
    example: 150.0,
    description: 'Price override for this period',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceOverride?: number;

  @ApiPropertyOptional({ example: 1, description: 'Minimum stay requirement' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  minimumStay?: number;

  @ApiPropertyOptional({ example: 30, description: 'Maximum stay allowed' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  maximumStay?: number;

  @ApiPropertyOptional({
    example: 'Bulk update notes',
    description: 'Additional notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
