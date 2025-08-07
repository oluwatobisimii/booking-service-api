import {
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AmenityCategory } from '../entities/amenity.entity';

export class CreateAmenityDto {
  @ApiProperty({
    example: 'WiFi',
    description: 'Name of the amenity',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    example: 'High-speed wireless internet connection',
    description: 'Description of the amenity',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    enum: AmenityCategory,
    example: AmenityCategory.TECHNOLOGY,
    description: 'Category of the amenity',
  })
  @IsEnum(AmenityCategory)
  category: AmenityCategory;

  @ApiPropertyOptional({
    example: 'wifi-icon',
    description: 'Icon identifier for the amenity',
  })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether amenity is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}

export class UpdateAmenityDto {
  @ApiPropertyOptional({
    example: 'WiFi',
    description: 'Name of the amenity',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'High-speed wireless internet connection',
    description: 'Description of the amenity',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: AmenityCategory,
    example: AmenityCategory.TECHNOLOGY,
    description: 'Category of the amenity',
  })
  @IsOptional()
  @IsEnum(AmenityCategory)
  category?: AmenityCategory;

  @ApiPropertyOptional({
    example: 'wifi-icon',
    description: 'Icon identifier for the amenity',
  })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether amenity is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}

export class AssignAmenityDto {
  @ApiProperty({
    example: 'uuid-string',
    description: 'ID of the amenity to assign',
  })
  @IsString()
  amenityId: string;
}

export class BulkAssignAmenitiesDto {
  @ApiProperty({
    example: ['uuid-1', 'uuid-2', 'uuid-3'],
    description: 'Array of amenity IDs to assign',
  })
  @IsString({ each: true })
  amenityIds: string[];
}
