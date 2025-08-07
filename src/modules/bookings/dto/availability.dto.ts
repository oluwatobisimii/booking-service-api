import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckAvailabilityDto {
  @ApiProperty({ description: 'Apartment ID to check availability for' })
  @IsUUID()
  @IsNotEmpty()
  apartmentId: string;

  @ApiProperty({ description: 'Check-in date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkInDate: string;

  @ApiProperty({ description: 'Check-out date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkOutDate: string;

  @ApiPropertyOptional({
    description: 'Number of guests',
    minimum: 1,
    maximum: 20,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  numberOfGuests?: number;
}

export class BulkAvailabilityDto {
  @ApiProperty({
    description: 'List of apartment IDs to check',
    type: [String],
  })
  @IsUUID('4', { each: true })
  @IsNotEmpty()
  apartmentIds: string[];

  @ApiProperty({ description: 'Check-in date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkInDate: string;

  @ApiProperty({ description: 'Check-out date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkOutDate: string;

  @ApiPropertyOptional({
    description: 'Number of guests',
    minimum: 1,
    maximum: 20,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  numberOfGuests?: number;
}
