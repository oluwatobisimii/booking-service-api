# Payments Module

This module handles all payment-related functionality for the PSA API, including payment processing, refunds, and webhook handling for multiple payment providers.

## Features

- **Multi-Provider Support**: Integrated with Paystack and Flutterwave
- **Payment Processing**: Initialize, verify, and track payments
- **Refund Management**: Create and process refunds
- **Webhook Handling**: Real-time payment status updates
- **Bank Transfer Support**: Manual bank transfer processing
- **Payment Analytics**: Comprehensive payment statistics
- **Secure Processing**: Webhook signature verification and secure API calls

## Supported Payment Methods

1. **Paystack**
   - Card payments
   - Bank transfers
   - USSD payments
   - QR codes

2. **Flutterwave**
   - Card payments
   - Bank transfers
   - Mobile money
   - USSD payments

3. **Manual Bank Transfer**
   - Direct bank account transfers
   - Manual verification process

## API Endpoints

### Payments

- `POST /payments/initialize` - Initialize a new payment
- `POST /payments/verify` - Verify payment status
- `GET /payments` - List payments with filters
- `GET /payments/analytics` - Get payment analytics
- `GET /payments/:id` - Get payment by ID
- `GET /payments/reference/:reference` - Get payment by reference
- `POST /payments/:id/status` - Update payment status (Admin only)

### Refunds

- `POST /refunds` - Create a new refund
- `GET /refunds` - List refunds with filters
- `GET /refunds/analytics` - Get refund analytics
- `GET /refunds/:id` - Get refund by ID
- `POST /refunds/:id/process` - Process a refund
- `POST /refunds/:id/status` - Update refund status

### Webhooks

- `POST /payments/webhooks/paystack` - Paystack webhook endpoint
- `POST /payments/webhooks/flutterwave` - Flutterwave webhook endpoint
- `GET /payments/webhooks` - List webhook logs
- `POST /payments/webhooks/:id/retry` - Retry failed webhook

## Configuration

### Environment Variables

Copy the example configuration:

```bash
cp src/modules/payments/payment.env.example .env
```

Update the following variables in your `.env` file:

```env
# Paystack
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
PAYSTACK_SECRET_KEY=your_paystack_secret_key

# Flutterwave
FLUTTERWAVE_PUBLIC_KEY=your_flutterwave_public_key
FLUTTERWAVE_SECRET_KEY=your_flutterwave_secret_key
FLUTTERWAVE_SECRET_HASH=your_flutterwave_secret_hash

# Bank Transfer
BANK_ACCOUNT_NAME=Your Business Name
BANK_ACCOUNT_NUMBER=1234567890
BANK_NAME=Your Bank Name
```

### Database Setup

The module includes the following entities:

1. **Payment** - Core payment records
2. **Refund** - Refund transactions
3. **PaymentWebhook** - Webhook processing logs

Run migrations to create the tables:

```bash
npm run migration:run
```

## Usage Examples

### Initialize a Payment

```typescript
const payment = await paymentService.initializePayment(
  {
    amount: 25000, // Amount in naira (or base currency)
    method: PaymentMethod.PAYSTACK,
    customerEmail: 'customer@example.com',
    bookingId: 'booking-uuid',
    description: 'Payment for apartment booking',
  },
  userId,
);
```

### Verify a Payment

```typescript
const verification = await paymentService.verifyPayment({
  reference: 'PSA_1625097600000_ABC123',
});
```

### Create a Refund

```typescript
const refund = await refundService.createRefund(
  {
    paymentId: 'payment-uuid',
    amount: 15000,
    reason: RefundReason.CANCELLATION,
    description: 'Customer cancelled booking',
  },
  adminUserId,
);
```

### Process a Refund

```typescript
const processedRefund = await refundService.processRefund('refund-uuid');
```

## Webhook Setup

### Paystack Webhooks

1. Log into your Paystack dashboard
2. Go to Settings > Webhooks
3. Add webhook URL: `https://your-domain.com/api/payments/webhooks/paystack`
4. Select events: `charge.success`, `charge.failed`, `transfer.success`, `transfer.failed`

### Flutterwave Webhooks

1. Log into your Flutterwave dashboard
2. Go to Settings > Webhooks
3. Add webhook URL: `https://your-domain.com/api/payments/webhooks/flutterwave`
4. Select events: `charge.completed`, `charge.failed`, `transfer.completed`, `transfer.failed`

## Security Considerations

1. **Webhook Verification**: All webhooks are verified using signature validation
2. **Environment Variables**: Keep all API keys secure and never commit to version control
3. **HTTPS Only**: All payment processing should be done over HTTPS
4. **Input Validation**: All payment data is validated before processing
5. **Error Handling**: Comprehensive error handling and logging

## Error Handling

The module includes comprehensive error handling:

- **Payment Initialization Failures**: Logged and user-friendly error messages
- **Verification Failures**: Automatic retry logic for network issues
- **Webhook Processing**: Failed webhooks are logged and can be retried
- **Database Errors**: Transaction rollback for data consistency

## Testing

### Test Mode

Use test API keys for development:

```env
# Paystack Test Keys
PAYSTACK_PUBLIC_KEY=pk_test_...
PAYSTACK_SECRET_KEY=sk_test_...

# Flutterwave Test Keys
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST-...
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST-...
```

### Test Cards

#### Paystack Test Cards

- **Success**: 4084084084084081
- **Insufficient Funds**: 4000000000000002
- **Invalid CVV**: 4000000000000127

#### Flutterwave Test Cards

- **Success**: 5531886652142950
- **Insufficient Funds**: 5531886652142968
- **Invalid CVV**: 5531886652142976

## Analytics and Reporting

The module provides comprehensive analytics:

### Payment Analytics

- Total payments and amounts
- Success rates
- Payment method breakdown
- Time-based analysis

### Refund Analytics

- Total refunds and amounts
- Refund reasons
- Success rates
- Processing times

## Troubleshooting

### Common Issues

1. **Payment Initialization Fails**
   - Check API keys are correct
   - Verify network connectivity
   - Check amount is above minimum threshold

2. **Webhook Not Received**
   - Verify webhook URL is accessible
   - Check webhook signature validation
   - Review webhook logs

3. **Refund Processing Fails**
   - Verify payment is refundable
   - Check refund amount doesn't exceed available amount
   - Review provider-specific refund policies

### Logging

All payment operations are logged with appropriate levels:

- **INFO**: Successful operations
- **WARN**: Retryable failures
- **ERROR**: Critical failures requiring attention

## Contributing

When adding new payment providers:

1. Create a new service extending the base payment interfaces
2. Add provider-specific DTOs and configurations
3. Update the payment service to handle the new provider
4. Add comprehensive tests
5. Update documentation

## License

This module is part of the PSA API and follows the same license terms.
