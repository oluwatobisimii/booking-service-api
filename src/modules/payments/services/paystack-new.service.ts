import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PaymentInitializationResponse,
  PaymentVerificationResponse,
} from './payment.service';

export interface PaystackInitializePaymentDto {
  reference: string;
  amount: number; // in kobo
  email: string;
  callback_url?: string;
  metadata?: any;
}

export interface PaystackTransferDto {
  source: string;
  amount: number; // in kobo
  recipient: string;
  reason: string;
  reference?: string;
}

@Injectable()
export class PaystackService {
  private readonly logger = new Logger(PaystackService.name);
  private readonly baseUrl = 'https://api.paystack.co';
  private readonly secretKey: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.get<string>('PAYSTACK_SECRET_KEY');
  }

  async initializePayment(
    dto: PaystackInitializePaymentDto,
  ): Promise<PaymentInitializationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference: dto.reference,
          amount: dto.amount,
          email: dto.email,
          callback_url: dto.callback_url,
          metadata: dto.metadata,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Payment initialization failed');
      }

      return {
        reference: dto.reference,
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
      };
    } catch (error) {
      this.logger.error('Failed to initialize Paystack payment', error);
      throw new Error('Payment initialization failed');
    }
  }

  async verifyPayment(reference: string): Promise<PaymentVerificationResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/transaction/verify/${reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Payment verification failed');
      }

      return {
        reference: data.data.reference,
        status: data.data.status,
        amount: data.data.amount / 100, // Convert from kobo to naira
        currency: data.data.currency,
        paidAt: new Date(data.data.paid_at),
        providerResponse: data.data,
      };
    } catch (error) {
      this.logger.error('Failed to verify Paystack payment', error);
      throw new Error('Payment verification failed');
    }
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha512', this.secretKey)
      .update(payload, 'utf-8')
      .digest('hex');

    return hash === signature;
  }
}
