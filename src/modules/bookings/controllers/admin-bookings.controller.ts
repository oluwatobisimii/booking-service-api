import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BookingsService } from '../bookings.service';
import { BookingAnalyticsService } from '../services/booking-analytics.service';
import { CreateBookingDto, UpdateBookingDto, BookingQueryDto } from '../dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('admin-bookings')
@Controller('admin/bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminBookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly analyticsService: BookingAnalyticsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all bookings with advanced filtering (Admin)' })
  @ApiResponse({ status: 200, description: 'List of bookings with pagination' })
  findAll(@Query() query: BookingQueryDto) {
    return this.bookingsService.findAllWithFilters(query);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get booking analytics dashboard data' })
  @ApiResponse({ status: 200, description: 'Booking analytics data' })
  getAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.analyticsService.getBookingAnalytics(start, end);
  }

  @Get('revenue-analytics')
  @ApiOperation({ summary: 'Get revenue analytics' })
  @ApiResponse({ status: 200, description: 'Revenue analytics data' })
  getRevenueAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.analyticsService.getRevenueAnalytics(start, end);
  }

  @Get('occupancy-report')
  @ApiOperation({ summary: 'Get occupancy report' })
  @ApiResponse({ status: 200, description: 'Occupancy report data' })
  getOccupancyReport(
    @Query('apartmentId') apartmentId?: string,
    @Query('year') year?: number,
  ) {
    return this.analyticsService.getOccupancyReport(apartmentId, year);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get booking trends' })
  @ApiResponse({ status: 200, description: 'Booking trends data' })
  getBookingTrends(@Query('days') days?: number) {
    return this.analyticsService.getBookingTrends(days);
  }

  @Post()
  @ApiOperation({ summary: 'Create booking (Admin)' })
  @ApiResponse({ status: 201, description: 'Booking created successfully' })
  create(@Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.createWithValidation(createBookingDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details (Admin)' })
  @ApiResponse({ status: 200, description: 'Booking details' })
  findOne(@Param('id') id: string) {
    return this.bookingsService.findOneWithAllDetails(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update booking (Admin)' })
  @ApiResponse({ status: 200, description: 'Booking updated successfully' })
  update(@Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto) {
    return this.bookingsService.updateWithValidation(id, updateBookingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel booking (Admin)' })
  @ApiResponse({ status: 200, description: 'Booking cancelled successfully' })
  cancel(@Param('id') id: string) {
    return this.bookingsService.cancel(id);
  }

  @Post(':id/confirm')
  @ApiOperation({ summary: 'Confirm booking (Admin)' })
  @ApiResponse({ status: 200, description: 'Booking confirmed successfully' })
  confirm(@Param('id') id: string) {
    return this.bookingsService.confirm(id);
  }

  @Post(':id/checkin')
  @ApiOperation({ summary: 'Check-in guest (Admin)' })
  @ApiResponse({ status: 200, description: 'Guest checked in successfully' })
  checkIn(@Param('id') id: string) {
    return this.bookingsService.checkIn(id);
  }

  @Post(':id/checkout')
  @ApiOperation({ summary: 'Check-out guest (Admin)' })
  @ApiResponse({ status: 200, description: 'Guest checked out successfully' })
  checkOut(@Param('id') id: string) {
    return this.bookingsService.checkOut(id);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Mark booking as completed (Admin)' })
  @ApiResponse({ status: 200, description: 'Booking completed successfully' })
  complete(@Param('id') id: string) {
    return this.bookingsService.complete(id);
  }

  @Patch(':id/notes')
  @ApiOperation({ summary: 'Update booking notes (Admin)' })
  @ApiResponse({ status: 200, description: 'Notes updated successfully' })
  updateNotes(@Param('id') id: string, @Body('notes') notes: string) {
    return this.bookingsService.updateNotes(id, notes);
  }
}
