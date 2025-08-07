import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PaymentService } from '../services/payment.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import {
  InitializePaymentDto,
  VerifyPaymentDto,
  PaymentQueryDto,
  UpdatePaymentStatusDto,
} from '../dto';
import { ResponseDto } from '../../../common/dto/response.dto';
import { PaginatedResponseDto } from '../../../common/dto/paginated-response.dto';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('initialize')
  @ApiOperation({
    summary: 'Initialize a new payment',
    description:
      'Create and initialize a new payment with the selected payment method',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment initialized successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid payment data',
  })
  async initializePayment(
    @Body() dto: InitializePaymentDto,
    @Request() req: any,
  ): Promise<ResponseDto> {
    const result = await this.paymentService.initializePayment(
      dto,
      req.user.id,
    );

    return {
      success: true,
      message: 'Payment initialized successfully',
      data: result,
    };
  }

  @Post('verify')
  @ApiOperation({
    summary: 'Verify a payment',
    description: 'Verify the status of a payment using its reference',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment verification result',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  async verifyPayment(@Body() dto: VerifyPaymentDto): Promise<ResponseDto> {
    const result = await this.paymentService.verifyPayment(dto);

    return {
      success: true,
      message: 'Payment verification completed',
      data: result,
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Get payments list',
    description: 'Retrieve a paginated list of payments with optional filters',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by payment status',
  })
  @ApiQuery({
    name: 'method',
    required: false,
    description: 'Filter by payment method',
  })
  @ApiQuery({
    name: 'customerEmail',
    required: false,
    description: 'Filter by customer email',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Filter by start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'Filter by end date',
  })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payments retrieved successfully',
    type: PaginatedResponseDto,
  })
  async getPayments(
    @Query() query: PaymentQueryDto,
  ): Promise<PaginatedResponseDto> {
    const { payments, total } = await this.paymentService.findAll(query);
    return new PaginatedResponseDto(payments, total, query.page, query.limit);
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get payment analytics',
    description: 'Retrieve payment analytics and statistics',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Analytics start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'Analytics end date',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment analytics retrieved successfully',
    type: ResponseDto,
  })
  async getPaymentAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseDto> {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const analytics = await this.paymentService.getPaymentAnalytics(start, end);

    return {
      success: true,
      message: 'Payment analytics retrieved successfully',
      data: analytics,
    };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get payment by ID',
    description: 'Retrieve a specific payment by its ID',
  })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment retrieved successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  async getPaymentById(@Param('id') id: string): Promise<ResponseDto> {
    const payment = await this.paymentService.findById(id);

    return {
      success: true,
      message: 'Payment retrieved successfully',
      data: payment,
    };
  }

  @Get('reference/:reference')
  @ApiOperation({
    summary: 'Get payment by reference',
    description: 'Retrieve a specific payment by its reference',
  })
  @ApiParam({ name: 'reference', description: 'Payment reference' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment retrieved successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  async getPaymentByReference(
    @Param('reference') reference: string,
  ): Promise<ResponseDto> {
    const payment = await this.paymentService.findByReference(reference);

    if (!payment) {
      return {
        success: false,
        message: 'Payment not found',
        data: null,
      };
    }

    return {
      success: true,
      message: 'Payment retrieved successfully',
      data: payment,
    };
  }

  @Post(':id/status')
  @ApiOperation({
    summary: 'Update payment status',
    description: 'Update the status of a payment (Admin only)',
  })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment status updated successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentStatusDto,
  ): Promise<ResponseDto> {
    const payment = await this.paymentService.updateStatus(id, dto);

    return {
      success: true,
      message: 'Payment status updated successfully',
      data: payment,
    };
  }
}
