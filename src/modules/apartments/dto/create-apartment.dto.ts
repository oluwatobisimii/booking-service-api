import {
  IsString,
  IsEnum,
  IsNumber,
  IsArray,
  IsOptional,
  IsBoolean,
  Min,
  Max,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApartmentType, ApartmentStatus } from '../../../common/enums';

export class CreateApartmentDto {
  @ApiProperty({
    description: 'Name of the apartment',
    example: 'Executive Two-Bedroom Suite',
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Detailed description of the apartment',
    example: 'Luxurious two-bedroom apartment with modern amenities...',
  })
  @IsString()
  description: string;

  @ApiProperty({
    enum: ApartmentType,
    description: 'Type of apartment',
    example: ApartmentType.TWO_BEDROOM,
  })
  @IsEnum(ApartmentType)
  type: ApartmentType;

  @ApiPropertyOptional({
    enum: ApartmentStatus,
    description: 'Current status of the apartment',
    default: ApartmentStatus.AVAILABLE,
  })
  @IsOptional()
  @IsEnum(ApartmentStatus)
  status?: ApartmentStatus;

  @ApiProperty({
    description: 'Price per night in NGN',
    example: 25000,
  })
  @IsNumber()
  @Min(0)
  pricePerNight: number;

  @ApiProperty({
    description: 'Maximum number of guests',
    example: 4,
  })
  @IsNumber()
  @Min(1)
  @Max(20)
  maxGuests: number;

  @ApiProperty({
    description: 'Number of bedrooms',
    example: 2,
  })
  @IsNumber()
  @Min(0)
  @Max(10)
  bedrooms: number;

  @ApiProperty({
    description: 'Number of bathrooms',
    example: 2,
  })
  @IsNumber()
  @Min(1)
  @Max(10)
  bathrooms: number;

  @ApiPropertyOptional({
    description: 'Size in square meters',
    example: 85.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  size?: number;

  @ApiPropertyOptional({
    description: 'List of amenities',
    example: ['WiFi', 'Air Conditioning', 'Kitchen', 'Parking'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional({
    description: 'Array of image URLs',
    example: [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
    ],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({
    description: 'Address of the apartment',
    example: '123 GRA Phase 2, Port Harcourt, Rivers State',
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  address?: string;

  @ApiPropertyOptional({
    description: 'Latitude coordinate',
    example: 4.8156,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude coordinate',
    example: 7.0498,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Floor number',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  floor?: number;

  @ApiPropertyOptional({
    description: 'Apartment number',
    example: 'A1',
  })
  @IsOptional()
  @IsString()
  @Length(0, 20)
  apartmentNumber?: string;

  @ApiPropertyOptional({
    description: 'Whether the apartment is active',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
