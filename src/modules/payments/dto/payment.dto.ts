import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsEmail,
  IsUUID,
  Min,
  Max,
  IsObject,
  IsNotEmpty,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '../../../common/enums';

export enum PaymentType {
  BOOKING = 'booking',
  DEPOSIT = 'deposit',
  BALANCE = 'balance',
  REFUND = 'refund',
  PENALTY = 'penalty',
}

export class CreatePaymentDto {
  @ApiProperty({
    description: 'Payment amount',
    example: 25000,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseFloat(value))
  amount: number;

  @ApiProperty({
    description: 'Payment method',
    enum: PaymentMethod,
    example: PaymentMethod.PAYSTACK,
  })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ApiPropertyOptional({
    description: 'Payment type',
    enum: PaymentType,
    example: PaymentType.BOOKING,
  })
  @IsOptional()
  @IsEnum(PaymentType)
  type?: PaymentType = PaymentType.BOOKING;

  @ApiPropertyOptional({
    description: 'Currency code',
    example: 'NGN',
    default: 'NGN',
  })
  @IsOptional()
  @IsString()
  currency?: string = 'NGN';

  @ApiPropertyOptional({
    description: 'Payment description',
    example: 'Booking payment for apartment XYZ',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  @IsEmail()
  customerEmail: string;

  @ApiPropertyOptional({
    description: 'Customer phone number',
    example: '+2348123456789',
  })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({
    description: 'Associated booking ID',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  bookingId?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { source: 'mobile_app' },
  })
  @IsOptional()
  @IsObject()
  metadata?: any;

  @ApiPropertyOptional({
    description: 'Callback URL for payment completion',
    example: 'https://yourapp.com/payment/callback',
  })
  @IsOptional()
  @IsString()
  callbackUrl?: string;
}

export class InitializePaymentDto extends CreatePaymentDto {}

export class VerifyPaymentDto {
  @ApiProperty({
    description: 'Payment reference to verify',
    example: 'PAY_123456789',
  })
  @IsString()
  @IsNotEmpty()
  reference: string;
}

export class UpdatePaymentStatusDto {
  @ApiProperty({
    description: 'Payment status',
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    example: 'completed',
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiPropertyOptional({
    description: 'Provider reference',
    example: 'flw_tx_123456789',
  })
  @IsOptional()
  @IsString()
  providerReference?: string;

  @ApiPropertyOptional({
    description: 'Provider response data',
  })
  @IsOptional()
  @IsObject()
  providerResponse?: any;
}

export class PaymentQueryDto {
  @ApiPropertyOptional({
    description: 'Payment status filter',
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Payment method filter',
    enum: PaymentMethod,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional({
    description: 'Start date filter (ISO string)',
    example: '2025-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date filter (ISO string)',
    example: '2025-12-31T23:59:59.999Z',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Customer email filter',
    example: 'customer@example.com',
  })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 10;
}
