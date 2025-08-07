import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, Between } from 'typeorm';
import { Refund, RefundStatus } from '../entities/refund.entity';
import { Payment } from '../entities/payment.entity';
import { PaystackService } from './paystack.service';
import { FlutterwaveService } from './flutterwave.service';
import { CreateRefundDto, RefundQueryDto, ProcessRefundDto } from '../dto';
import { PaymentMethod } from '../../../common/enums';

@Injectable()
export class RefundService {
  constructor(
    @InjectRepository(Refund)
    private refundRepository: Repository<Refund>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private paystackService: PaystackService,
    private flutterwaveService: FlutterwaveService,
  ) {}

  async createRefund(dto: CreateRefundDto, userId: string): Promise<Refund> {
    // Find the payment
    const payment = await this.paymentRepository.findOne({
      where: { id: dto.paymentId },
      relations: ['refunds'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Validate payment status
    if (!payment.canBeRefunded) {
      throw new BadRequestException('Payment cannot be refunded');
    }

    // Check if refund amount is valid
    if (dto.amount > payment.refundableAmount) {
      throw new BadRequestException(
        `Refund amount cannot exceed refundable amount of ${payment.refundableAmount}`,
      );
    }

    // Generate refund reference
    const reference = this.generateRefundReference();

    // Create refund record
    const refund = this.refundRepository.create({
      reference,
      amount: dto.amount,
      currency: payment.currency,
      reason: dto.reason,
      description: dto.description,
      paymentId: dto.paymentId,
      initiatedBy: userId,
      metadata: dto.metadata,
      status: RefundStatus.PENDING,
    });

    return this.refundRepository.save(refund);
  }

  async processRefund(refundId: string): Promise<Refund> {
    const refund = await this.refundRepository.findOne({
      where: { id: refundId },
      relations: ['payment'],
    });

    if (!refund) {
      throw new NotFoundException('Refund not found');
    }

    if (refund.status !== RefundStatus.PENDING) {
      throw new BadRequestException('Refund has already been processed');
    }

    // Update status to processing
    refund.status = RefundStatus.PROCESSING;
    await this.refundRepository.save(refund);

    try {
      // Process refund based on payment method
      switch (refund.payment.method) {
        case PaymentMethod.PAYSTACK:
          await this.processPaystackRefund(refund);
          break;

        case PaymentMethod.FLUTTERWAVE:
          await this.processFlutterwaveRefund(refund);
          break;

        default:
          // For other methods, mark as completed (manual process)
          refund.status = RefundStatus.COMPLETED;
          refund.processedAt = new Date();
          break;
      }

      return this.refundRepository.save(refund);
    } catch (error) {
      // Update status to failed
      refund.status = RefundStatus.FAILED;
      await this.refundRepository.save(refund);
      throw error;
    }
  }

  async findById(id: string): Promise<Refund> {
    const refund = await this.refundRepository.findOne({
      where: { id },
      relations: ['payment', 'initiatedByUser'],
    });

    if (!refund) {
      throw new NotFoundException('Refund not found');
    }

    return refund;
  }

  async findAll(
    query: RefundQueryDto,
  ): Promise<{ refunds: Refund[]; total: number }> {
    const whereConditions: any = {};

    if (query.status) {
      whereConditions.status = query.status;
    }

    if (query.reason) {
      whereConditions.reason = query.reason;
    }

    if (query.paymentId) {
      whereConditions.paymentId = query.paymentId;
    }

    if (query.startDate && query.endDate) {
      whereConditions.createdAt = Between(
        new Date(query.startDate),
        new Date(query.endDate),
      );
    }

    const options: FindManyOptions<Refund> = {
      where: whereConditions,
      relations: ['payment', 'initiatedByUser'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    };

    const [refunds, total] = await this.refundRepository.findAndCount(options);

    return { refunds, total };
  }

  async updateRefundStatus(id: string, dto: ProcessRefundDto): Promise<Refund> {
    const refund = await this.findById(id);

    refund.status = dto.status as RefundStatus;
    refund.providerReference = dto.providerReference;
    refund.providerResponse = dto.providerResponse;

    if (dto.status === 'completed') {
      refund.processedAt = new Date();
    }

    return this.refundRepository.save(refund);
  }

  async getRefundAnalytics(startDate?: Date, endDate?: Date) {
    const whereConditions: any = {};

    if (startDate && endDate) {
      whereConditions.createdAt = Between(startDate, endDate);
    }

    const totalRefunds = await this.refundRepository.count({
      where: whereConditions,
    });

    const completedRefunds = await this.refundRepository.count({
      where: { ...whereConditions, status: RefundStatus.COMPLETED },
    });

    const totalAmount = await this.refundRepository
      .createQueryBuilder('refund')
      .select('SUM(refund.amount)', 'total')
      .where(whereConditions)
      .andWhere('refund.status = :status', { status: RefundStatus.COMPLETED })
      .getRawOne();

    const refundsByReason = await this.refundRepository
      .createQueryBuilder('refund')
      .select('refund.reason', 'reason')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(refund.amount)', 'amount')
      .where(whereConditions)
      .groupBy('refund.reason')
      .getRawMany();

    const refundsByStatus = await this.refundRepository
      .createQueryBuilder('refund')
      .select('refund.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where(whereConditions)
      .groupBy('refund.status')
      .getRawMany();

    return {
      totalRefunds,
      completedRefunds,
      successRate:
        totalRefunds > 0 ? (completedRefunds / totalRefunds) * 100 : 0,
      totalAmount: parseFloat(totalAmount?.total || '0'),
      refundsByReason,
      refundsByStatus,
    };
  }

  private async processPaystackRefund(refund: Refund): Promise<void> {
    // Note: Paystack doesn't have direct refund API,
    // you need to use transfers to send money back
    // This is a placeholder for the actual implementation
    throw new Error('Paystack refund processing not implemented');
  }

  private async processFlutterwaveRefund(refund: Refund): Promise<void> {
    // Flutterwave also doesn't have direct refund API in most cases
    // This would require manual transfer or dispute resolution
    // This is a placeholder for the actual implementation
    throw new Error('Flutterwave refund processing not implemented');
  }

  private generateRefundReference(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `REF_${timestamp}_${random}`;
  }
}
