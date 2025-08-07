import {
  Controller,
  Post,
  Body,
  Headers,
  HttpStatus,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { WebhookService } from '../services/webhook.service';
import { ResponseDto } from '../../../common/dto/response.dto';
import {
  WebhookProvider,
  WebhookStatus,
} from '../entities/payment-webhook.entity';
import { IsPublic } from '../../../common/decorators/public.decorator';

@ApiTags('Payment Webhooks')
@Controller('payments/webhooks')
export class WebhooksController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('paystack')
  @IsPublic()
  @ApiOperation({
    summary: 'Paystack webhook endpoint',
    description: 'Receive and process Paystack webhook notifications',
  })
  @ApiHeader({
    name: 'x-paystack-signature',
    description: 'Paystack webhook signature for verification',
    required: true,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid webhook signature or payload',
  })
  async handlePaystackWebhook(
    @Body() payload: any,
    @Headers('x-paystack-signature') signature: string,
  ): Promise<{ message: string }> {
    await this.webhookService.processPaystackWebhook(payload, signature);

    return { message: 'Webhook processed successfully' };
  }

  @Post('flutterwave')
  @IsPublic()
  @ApiOperation({
    summary: 'Flutterwave webhook endpoint',
    description: 'Receive and process Flutterwave webhook notifications',
  })
  @ApiHeader({
    name: 'verif-hash',
    description: 'Flutterwave webhook signature for verification',
    required: true,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid webhook signature or payload',
  })
  async handleFlutterwaveWebhook(
    @Body() payload: any,
    @Headers('verif-hash') signature: string,
  ): Promise<{ message: string }> {
    await this.webhookService.processFlutterwaveWebhook(payload, signature);

    return { message: 'Webhook processed successfully' };
  }

  @Get()
  @ApiOperation({
    summary: 'Get webhook logs',
    description: 'Retrieve webhook processing logs with optional filters',
  })
  @ApiQuery({
    name: 'provider',
    required: false,
    enum: WebhookProvider,
    description: 'Filter by webhook provider',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: WebhookStatus,
    description: 'Filter by webhook status',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of records to return',
    type: Number,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook logs retrieved successfully',
    type: ResponseDto,
  })
  async getWebhooks(
    @Query('provider') provider?: WebhookProvider,
    @Query('status') status?: WebhookStatus,
    @Query('limit') limit?: number,
  ): Promise<ResponseDto> {
    const webhooks = await this.webhookService.findWebhooks(
      provider,
      status,
      limit || 50,
    );

    return {
      success: true,
      message: 'Webhook logs retrieved successfully',
      data: webhooks,
    };
  }

  @Post(':id/retry')
  @ApiOperation({
    summary: 'Retry failed webhook',
    description: 'Retry processing a failed webhook',
  })
  @ApiParam({ name: 'id', description: 'Webhook ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook retry initiated successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Webhook not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Webhook cannot be retried',
  })
  async retryWebhook(@Param('id') id: string): Promise<ResponseDto> {
    const webhook = await this.webhookService.retryFailedWebhook(id);

    return {
      success: true,
      message: 'Webhook retry initiated successfully',
      data: webhook,
    };
  }
}
