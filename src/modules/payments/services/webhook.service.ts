import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaymentWebhook,
  WebhookStatus,
  WebhookProvider,
} from '../entities/payment-webhook.entity';
import { PaymentService } from './payment.service';
import { PaystackService } from './paystack.service';
import { FlutterwaveService } from './flutterwave.service';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectRepository(PaymentWebhook)
    private webhookRepository: Repository<PaymentWebhook>,
    private paymentService: PaymentService,
    private paystackService: PaystackService,
    private flutterwaveService: FlutterwaveService,
  ) {}

  async processPaystackWebhook(
    payload: any,
    signature: string,
  ): Promise<PaymentWebhook> {
    // Create webhook record
    const webhook = this.webhookRepository.create({
      provider: WebhookProvider.PAYSTACK,
      event: payload.event,
      payload: payload,
      signature: signature,
      status: WebhookStatus.PENDING,
    });

    await this.webhookRepository.save(webhook);

    try {
      // Verify webhook signature
      const rawPayload = JSON.stringify(payload);
      const isValid = this.paystackService.verifyWebhookSignature(
        rawPayload,
        signature,
      );

      if (!isValid) {
        webhook.status = WebhookStatus.FAILED;
        webhook.errorMessage = 'Invalid webhook signature';
        await this.webhookRepository.save(webhook);
        throw new Error('Invalid webhook signature');
      }

      // Extract payment reference
      const reference = payload.data?.reference;
      if (reference) {
        webhook.paymentReference = reference;
      }

      // Process based on event type
      switch (payload.event) {
        case 'charge.success':
          await this.processPaymentSuccess(payload.data);
          break;
        case 'charge.failed':
          await this.processPaymentFailure(payload.data);
          break;
        case 'transfer.success':
          await this.processTransferSuccess(payload.data);
          break;
        case 'transfer.failed':
          await this.processTransferFailure(payload.data);
          break;
        default:
          this.logger.warn(`Unhandled Paystack event: ${payload.event}`);
      }

      webhook.status = WebhookStatus.PROCESSED;
      webhook.processedAt = new Date();
      webhook.processingLog = `Successfully processed ${payload.event} event`;
    } catch (error) {
      webhook.status = WebhookStatus.FAILED;
      webhook.errorMessage = error.message;
      this.logger.error('Failed to process Paystack webhook', error);
    }

    return this.webhookRepository.save(webhook);
  }

  async processFlutterwaveWebhook(
    payload: any,
    signature: string,
  ): Promise<PaymentWebhook> {
    // Create webhook record
    const webhook = this.webhookRepository.create({
      provider: WebhookProvider.FLUTTERWAVE,
      event: payload.event,
      payload: payload,
      signature: signature,
      status: WebhookStatus.PENDING,
    });

    await this.webhookRepository.save(webhook);

    try {
      // Verify webhook signature
      const rawPayload = JSON.stringify(payload);
      const isValid = this.flutterwaveService.verifyWebhookSignature(
        rawPayload,
        signature,
      );

      if (!isValid) {
        webhook.status = WebhookStatus.FAILED;
        webhook.errorMessage = 'Invalid webhook signature';
        await this.webhookRepository.save(webhook);
        throw new Error('Invalid webhook signature');
      }

      // Extract payment reference
      const reference = payload.data?.tx_ref;
      if (reference) {
        webhook.paymentReference = reference;
      }

      // Process based on event type
      switch (payload.event) {
        case 'charge.completed':
          await this.processPaymentSuccess(payload.data);
          break;
        case 'charge.failed':
          await this.processPaymentFailure(payload.data);
          break;
        case 'transfer.completed':
          await this.processTransferSuccess(payload.data);
          break;
        case 'transfer.failed':
          await this.processTransferFailure(payload.data);
          break;
        default:
          this.logger.warn(`Unhandled Flutterwave event: ${payload.event}`);
      }

      webhook.status = WebhookStatus.PROCESSED;
      webhook.processedAt = new Date();
      webhook.processingLog = `Successfully processed ${payload.event} event`;
    } catch (error) {
      webhook.status = WebhookStatus.FAILED;
      webhook.errorMessage = error.message;
      this.logger.error('Failed to process Flutterwave webhook', error);
    }

    return this.webhookRepository.save(webhook);
  }

  async retryFailedWebhook(webhookId: string): Promise<PaymentWebhook> {
    const webhook = await this.webhookRepository.findOne({
      where: { id: webhookId },
    });

    if (!webhook) {
      throw new Error('Webhook not found');
    }

    if (webhook.status !== WebhookStatus.FAILED) {
      throw new Error('Only failed webhooks can be retried');
    }

    if (webhook.retryCount >= 3) {
      throw new Error('Maximum retry attempts exceeded');
    }

    webhook.retryCount++;
    webhook.status = WebhookStatus.PENDING;
    webhook.errorMessage = null;

    await this.webhookRepository.save(webhook);

    // Retry processing based on provider
    if (webhook.provider === WebhookProvider.PAYSTACK) {
      return this.processPaystackWebhook(webhook.payload, webhook.signature);
    } else {
      return this.processFlutterwaveWebhook(webhook.payload, webhook.signature);
    }
  }

  async findWebhooks(
    provider?: WebhookProvider,
    status?: WebhookStatus,
    limit = 50,
  ): Promise<PaymentWebhook[]> {
    const whereConditions: any = {};

    if (provider) {
      whereConditions.provider = provider;
    }

    if (status) {
      whereConditions.status = status;
    }

    return this.webhookRepository.find({
      where: whereConditions,
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private async processPaymentSuccess(data: any): Promise<void> {
    try {
      const reference = data.reference || data.tx_ref;
      const payment = await this.paymentService.findByReference(reference);

      if (payment) {
        await this.paymentService.updateStatus(payment.id, {
          status: 'completed',
          providerReference: data.id || data.flw_ref,
          providerResponse: data,
        });
        this.logger.log(`Payment ${reference} marked as successful`);
      } else {
        this.logger.warn(`Payment not found for reference: ${reference}`);
      }
    } catch (error) {
      this.logger.error('Failed to process payment success', error);
      throw error;
    }
  }

  private async processPaymentFailure(data: any): Promise<void> {
    try {
      const reference = data.reference || data.tx_ref;
      const payment = await this.paymentService.findByReference(reference);

      if (payment) {
        await this.paymentService.updateStatus(payment.id, {
          status: 'failed',
          providerReference: data.id || data.flw_ref,
          providerResponse: data,
        });
        this.logger.log(`Payment ${reference} marked as failed`);
      } else {
        this.logger.warn(`Payment not found for reference: ${reference}`);
      }
    } catch (error) {
      this.logger.error('Failed to process payment failure', error);
      throw error;
    }
  }

  private async processTransferSuccess(data: any): Promise<void> {
    this.logger.log(`Transfer successful: ${data.reference || data.id}`);
    // Add logic to update refund status if this is a refund transfer
  }

  private async processTransferFailure(data: any): Promise<void> {
    this.logger.log(`Transfer failed: ${data.reference || data.id}`);
    // Add logic to update refund status if this is a refund transfer
  }
}
