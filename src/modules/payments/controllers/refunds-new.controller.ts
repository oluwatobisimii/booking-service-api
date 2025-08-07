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
import { RefundService } from '../services/refund.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CreateRefundDto, RefundQueryDto, ProcessRefundDto } from '../dto';
import { ResponseDto } from '../../../common/dto/response.dto';
import { PaginatedResponseDto } from '../../../common/dto/paginated-response.dto';

@ApiTags('Refunds')
@Controller('refunds')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RefundsController {
  constructor(private readonly refundService: RefundService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new refund',
    description: 'Initiate a refund for a payment',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Refund created successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid refund data or payment cannot be refunded',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  async createRefund(
    @Body() dto: CreateRefundDto,
    @Request() req: any,
  ): Promise<ResponseDto> {
    const refund = await this.refundService.createRefund(dto, req.user.id);

    return {
      success: true,
      message: 'Refund created successfully',
      data: refund,
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Get refunds list',
    description: 'Retrieve a paginated list of refunds with optional filters',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by refund status',
  })
  @ApiQuery({
    name: 'reason',
    required: false,
    description: 'Filter by refund reason',
  })
  @ApiQuery({
    name: 'paymentId',
    required: false,
    description: 'Filter by payment ID',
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
    description: 'Refunds retrieved successfully',
    type: PaginatedResponseDto,
  })
  async getRefunds(
    @Query() query: RefundQueryDto,
  ): Promise<PaginatedResponseDto> {
    const { refunds, total } = await this.refundService.findAll(query);
    return new PaginatedResponseDto(refunds, total, query.page, query.limit);
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get refund analytics',
    description: 'Retrieve refund analytics and statistics',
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
    description: 'Refund analytics retrieved successfully',
    type: ResponseDto,
  })
  async getRefundAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseDto> {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const analytics = await this.refundService.getRefundAnalytics(start, end);

    return {
      success: true,
      message: 'Refund analytics retrieved successfully',
      data: analytics,
    };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get refund by ID',
    description: 'Retrieve a specific refund by its ID',
  })
  @ApiParam({ name: 'id', description: 'Refund ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund retrieved successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Refund not found',
  })
  async getRefundById(@Param('id') id: string): Promise<ResponseDto> {
    const refund = await this.refundService.findById(id);

    return {
      success: true,
      message: 'Refund retrieved successfully',
      data: refund,
    };
  }

  @Post(':id/process')
  @ApiOperation({
    summary: 'Process a refund',
    description: 'Process a pending refund (Admin only)',
  })
  @ApiParam({ name: 'id', description: 'Refund ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund processed successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Refund not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Refund has already been processed',
  })
  async processRefund(@Param('id') id: string): Promise<ResponseDto> {
    const refund = await this.refundService.processRefund(id);

    return {
      success: true,
      message: 'Refund processed successfully',
      data: refund,
    };
  }

  @Post(':id/status')
  @ApiOperation({
    summary: 'Update refund status',
    description: 'Update the status of a refund (Admin only)',
  })
  @ApiParam({ name: 'id', description: 'Refund ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund status updated successfully',
    type: ResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Refund not found',
  })
  async updateRefundStatus(
    @Param('id') id: string,
    @Body() dto: ProcessRefundDto,
  ): Promise<ResponseDto> {
    const refund = await this.refundService.updateRefundStatus(id, dto);

    return {
      success: true,
      message: 'Refund status updated successfully',
      data: refund,
    };
  }
}
