import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Payment } from '../entities/payment.entity';
import { PaystackService } from './paystack.service';
import { FlutterwaveService } from './flutterwave.service';
import {
  InitializePaymentDto,
  VerifyPaymentDto,
  UpdatePaymentStatusDto,
  PaymentQueryDto,
} from '../dto';
import { PaymentMethod, PaymentStatus } from '../../../common/enums';

export interface PaymentInitializationResponse {
  reference: string;
  authorizationUrl?: string;
  accessCode?: string;
  paymentUrl?: string;
  checkoutUrl?: string;
}

export interface PaymentVerificationResponse {
  reference: string;
  status: string;
  amount: number;
  currency: string;
  paidAt: Date;
  providerResponse: any;
}

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private paystackService: PaystackService,
    private flutterwaveService: FlutterwaveService,
    private configService: ConfigService,
  ) {}

  async initializePayment(
    dto: InitializePaymentDto,
    userId: string,
  ): Promise<PaymentInitializationResponse> {
    // Generate unique payment reference
    const reference = this.generatePaymentReference();

    // Create payment record
    const paymentData: any = {
      paymentReference: reference,
      reference: reference,
      amount: dto.amount,
      currency: dto.currency || 'NGN',
      method: dto.method,
      description: dto.description,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      userId,
      status: 'pending' as any,
    };

    // Add booking reference if provided
    if (dto.bookingId) {
      paymentData.booking = { id: dto.bookingId };
    }

    const payment = this.paymentRepository.create({
      ...paymentData,
      status: PaymentStatus.PENDING,
    });

    const savedPayment = (await this.paymentRepository.save(
      payment,
    )) as unknown as Payment;

    // Initialize payment with appropriate provider
    let initializationResponse: PaymentInitializationResponse;

    switch (dto.method) {
      case PaymentMethod.PAYSTACK:
        initializationResponse = await this.paystackService.initializePayment({
          reference,
          amount: dto.amount * 100, // Convert to kobo
          email: dto.customerEmail,
          callback_url: dto.callbackUrl,
          metadata: {
            paymentId: savedPayment.id,
            userId,
            ...dto.metadata,
          },
        });
        break;

      case PaymentMethod.FLUTTERWAVE:
        initializationResponse =
          await this.flutterwaveService.initializePayment({
            tx_ref: reference,
            amount: dto.amount,
            currency: dto.currency || 'NGN',
            redirect_url: dto.callbackUrl,
            customer: {
              email: dto.customerEmail,
              phone_number: dto.customerPhone,
            },
            customizations: {
              title: 'PSA Payment',
              description: dto.description || 'Payment for PSA services',
            },
            meta: {
              paymentId: savedPayment.id,
              userId,
              ...dto.metadata,
            },
          });
        break;

      case PaymentMethod.BANK_TRANSFER:
        // For bank transfers, we'll provide bank details
        initializationResponse =
          await this.generateBankTransferDetails(reference);
        break;

      default:
        throw new BadRequestException(
          `Unsupported payment method: ${dto.method}`,
        );
    }

    return {
      reference,
      ...initializationResponse,
    };
  }

  async verifyPayment(
    dto: VerifyPaymentDto,
  ): Promise<PaymentVerificationResponse> {
    const payment = await this.findByReference(dto.reference);

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    let verificationResponse: PaymentVerificationResponse;

    switch (payment.method) {
      case PaymentMethod.PAYSTACK:
        verificationResponse = await this.paystackService.verifyPayment(
          dto.reference,
        );
        break;

      case PaymentMethod.FLUTTERWAVE:
        verificationResponse = await this.flutterwaveService.verifyPayment(
          dto.reference,
        );
        break;

      default:
        throw new BadRequestException(
          `Cannot verify payment method: ${payment.method}`,
        );
    }

    // Update payment status based on verification
    await this.updatePaymentFromVerification(payment, verificationResponse);

    return verificationResponse;
  }

  async findByReference(reference: string): Promise<Payment> {
    return this.paymentRepository.findOne({
      where: { reference },
      relations: ['user', 'booking'],
    });
  }

  async findById(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['user', 'booking', 'refunds'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async findAll(
    query: PaymentQueryDto,
  ): Promise<{ payments: Payment[]; total: number }> {
    const whereConditions: any = {};

    if (query.status) {
      whereConditions.status = query.status;
    }

    if (query.method) {
      whereConditions.method = query.method;
    }

    if (query.customerEmail) {
      whereConditions.customerEmail = query.customerEmail;
    }

    if (query.startDate && query.endDate) {
      whereConditions.createdAt = Between(
        new Date(query.startDate),
        new Date(query.endDate),
      );
    }

    const options: FindManyOptions<Payment> = {
      where: whereConditions,
      relations: ['user', 'booking'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    };

    const [payments, total] =
      await this.paymentRepository.findAndCount(options);

    return { payments, total };
  }

  async updateStatus(
    id: string,
    dto: UpdatePaymentStatusDto,
  ): Promise<Payment> {
    const payment = await this.findById(id);

    payment.status = dto.status as any;
    payment.providerReference = dto.providerReference;
    payment.providerResponse = dto.providerResponse;

    if (dto.status === 'completed') {
      payment.paidAt = new Date();
    }

    return this.paymentRepository.save(payment);
  }

  async getPaymentAnalytics(startDate?: Date, endDate?: Date) {
    const whereConditions: any = {};

    if (startDate && endDate) {
      whereConditions.createdAt = Between(startDate, endDate);
    }

    const totalPayments = await this.paymentRepository.count({
      where: whereConditions,
    });

    const successfulPayments = await this.paymentRepository.count({
      where: { ...whereConditions, status: 'completed' },
    });

    const totalAmount = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where(whereConditions)
      .andWhere('payment.status = :status', { status: 'completed' })
      .getRawOne();

    const paymentsByMethod = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.method', 'method')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(payment.amount)', 'amount')
      .where(whereConditions)
      .groupBy('payment.method')
      .getRawMany();

    return {
      totalPayments,
      successfulPayments,
      successRate:
        totalPayments > 0 ? (successfulPayments / totalPayments) * 100 : 0,
      totalAmount: parseFloat(totalAmount?.total || '0'),
      paymentsByMethod,
    };
  }

  private generatePaymentReference(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PSA_${timestamp}_${random}`;
  }

  private async generateBankTransferDetails(
    reference: string,
  ): Promise<PaymentInitializationResponse> {
    // This would typically fetch bank account details from configuration
    const bankDetails = {
      accountName: this.configService.get('BANK_ACCOUNT_NAME'),
      accountNumber: this.configService.get('BANK_ACCOUNT_NUMBER'),
      bankName: this.configService.get('BANK_NAME'),
    };

    return {
      reference,
      paymentUrl: `https://yourapp.com/payment/bank-transfer/${reference}`,
      ...bankDetails,
    };
  }

  private async updatePaymentFromVerification(
    payment: Payment,
    verification: PaymentVerificationResponse,
  ): Promise<Payment> {
    payment.status = this.mapProviderStatusToLocal(verification.status);
    payment.providerReference = verification.reference;
    payment.providerResponse = verification.providerResponse;

    if (
      verification.status === 'success' ||
      verification.status === 'completed'
    ) {
      payment.paidAt = verification.paidAt;
    }

    return this.paymentRepository.save(payment);
  }

  private mapProviderStatusToLocal(providerStatus: string): any {
    const statusMap: { [key: string]: string } = {
      success: 'completed',
      successful: 'completed',
      completed: 'completed',
      failed: 'failed',
      cancelled: 'cancelled',
      pending: 'pending',
    };

    return statusMap[providerStatus.toLowerCase()] || 'pending';
  }
}
