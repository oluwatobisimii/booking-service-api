import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

// Controllers
import {
  PaymentsController,
  WebhooksController,
  RefundsController,
} from './controllers';

// Services
import {
  PaymentService,
  PaystackService,
  FlutterwaveService,
  RefundService,
  WebhookService,
} from './services';

// Entities
import { Payment, Refund, PaymentWebhook } from './entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Refund, PaymentWebhook]),
    ConfigModule,
  ],
  controllers: [PaymentsController, WebhooksController, RefundsController],
  providers: [
    PaymentService,
    PaystackService,
    FlutterwaveService,
    RefundService,
    WebhookService,
  ],
  exports: [PaymentService, RefundService],
})
export class PaymentsModule {}
