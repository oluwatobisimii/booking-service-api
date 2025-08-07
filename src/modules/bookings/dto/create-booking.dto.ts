import {
  IsDateString,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUUID,
  IsArray,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({ description: 'Apartment ID to book' })
  @IsUUID()
  @IsNotEmpty()
  apartmentId: string;

  @ApiProperty({ description: 'Guest email address' })
  @IsEmail()
  @IsNotEmpty()
  guestEmail: string;

  @ApiProperty({ description: 'Guest full name' })
  @IsString()
  @IsNotEmpty()
  guestName: string;

  @ApiPropertyOptional({ description: 'Guest phone number' })
  @IsOptional()
  @IsPhoneNumber()
  guestPhone?: string;

  @ApiProperty({ description: 'Number of guests', minimum: 1, maximum: 20 })
  @IsInt()
  @Min(1)
  @Max(20)
  numberOfGuests: number;

  @ApiProperty({ description: 'Check-in date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkInDate: string;

  @ApiProperty({ description: 'Check-out date (YYYY-MM-DD)' })
  @IsDateString()
  @IsNotEmpty()
  checkOutDate: string;

  @ApiPropertyOptional({ description: 'Special requests from guest' })
  @IsOptional()
  @IsString()
  specialRequests?: string;

  @ApiPropertyOptional({
    description: 'Additional services to book',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  serviceIds?: string[];

  @ApiPropertyOptional({ description: 'Coupon code for discount' })
  @IsOptional()
  @IsString()
  couponCode?: string;

  @ApiPropertyOptional({ description: 'Referral code' })
  @IsOptional()
  @IsString()
  referralCode?: string;

  @ApiPropertyOptional({ description: 'Guest user ID if authenticated' })
  @IsOptional()
  @IsUUID()
  guestId?: string;
}
