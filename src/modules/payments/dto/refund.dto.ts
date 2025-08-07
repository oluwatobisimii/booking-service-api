import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsUUID,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RefundReason } from '../entities/refund.entity';

export class CreateRefundDto {
  @ApiProperty({
    description: 'Payment ID to refund',
    format: 'uuid',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  paymentId: string;

  @ApiProperty({
    description: 'Refund amount',
    example: 15000,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseFloat(value))
  amount: number;

  @ApiProperty({
    description: 'Reason for refund',
    enum: RefundReason,
    example: RefundReason.CANCELLATION,
  })
  @IsEnum(RefundReason)
  reason: RefundReason;

  @ApiPropertyOptional({
    description: 'Detailed description of refund reason',
    example: 'Customer cancelled booking 24 hours before check-in',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata for the refund',
    example: {
      cancellation_policy: 'flexible',
      admin_notes: 'Approved by manager',
    },
  })
  @IsOptional()
  metadata?: any;
}

export class RefundQueryDto {
  @ApiPropertyOptional({
    description: 'Refund status filter',
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Refund reason filter',
    enum: RefundReason,
  })
  @IsOptional()
  @IsEnum(RefundReason)
  reason?: RefundReason;

  @ApiPropertyOptional({
    description: 'Payment ID filter',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  paymentId?: string;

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
  @Transform(({ value }) => parseInt(value))
  limit?: number = 10;
}

export class ProcessRefundDto {
  @ApiProperty({
    description: 'Refund status',
    enum: ['processing', 'completed', 'failed'],
    example: 'completed',
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiPropertyOptional({
    description: 'Provider reference for the refund',
    example: 'flw_rf_123456789',
  })
  @IsOptional()
  @IsString()
  providerReference?: string;

  @ApiPropertyOptional({
    description: 'Provider response data',
  })
  @IsOptional()
  providerResponse?: any;
}
