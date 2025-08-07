import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PaymentInitializationResponse,
  PaymentVerificationResponse,
} from './payment.service';

export interface FlutterwaveInitializePaymentDto {
  tx_ref: string;
  amount: number;
  currency: string;
  redirect_url?: string;
  customer: {
    email: string;
    phone_number?: string;
    name?: string;
  };
  customizations?: {
    title?: string;
    description?: string;
    logo?: string;
  };
  meta?: any;
}

@Injectable()
export class FlutterwaveService {
  private readonly logger = new Logger(FlutterwaveService.name);
  private readonly baseUrl = 'https://api.flutterwave.com/v3';
  private readonly secretKey: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.get<string>('FLUTTERWAVE_SECRET_KEY');
  }

  async initializePayment(
    dto: FlutterwaveInitializePaymentDto,
  ): Promise<PaymentInitializationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: dto.tx_ref,
          amount: dto.amount,
          currency: dto.currency,
          redirect_url: dto.redirect_url,
          customer: dto.customer,
          customizations: dto.customizations,
          meta: dto.meta,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Payment initialization failed');
      }

      return {
        reference: dto.tx_ref,
        paymentUrl: data.data.link,
        checkoutUrl: data.data.link,
      };
    } catch (error) {
      this.logger.error('Failed to initialize Flutterwave payment', error);
      throw new Error('Payment initialization failed');
    }
  }

  async verifyPayment(
    transactionId: string,
  ): Promise<PaymentVerificationResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/transactions/${transactionId}/verify`,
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
        reference: data.data.tx_ref,
        status: data.data.status,
        amount: data.data.amount,
        currency: data.data.currency,
        paidAt: new Date(data.data.created_at),
        providerResponse: data.data,
      };
    } catch (error) {
      this.logger.error('Failed to verify Flutterwave payment', error);
      throw new Error('Payment verification failed');
    }
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto');
    const secretHash = this.configService.get<string>(
      'FLUTTERWAVE_SECRET_HASH',
    );

    if (!secretHash) {
      this.logger.warn('FLUTTERWAVE_SECRET_HASH not configured');
      return false;
    }

    const hash = crypto
      .createHmac('sha256', secretHash)
      .update(payload, 'utf-8')
      .digest('hex');

    return hash === signature;
  }
}
