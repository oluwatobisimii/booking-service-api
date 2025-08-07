import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AvailabilityService } from '../services/availability.service';
import { CheckAvailabilityDto, BulkAvailabilityDto } from '../dto';

@ApiTags('booking-availability')
@Controller('bookings/availability')
export class BookingAvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post('check')
  @ApiOperation({ summary: 'Check apartment availability for specific dates' })
  @ApiResponse({
    status: 200,
    description: 'Availability check result',
    schema: {
      type: 'object',
      properties: {
        apartmentId: { type: 'string' },
        isAvailable: { type: 'boolean' },
        totalNights: { type: 'number' },
        conflictingBookings: { type: 'array' },
        suggestedDates: { type: 'array' },
      },
    },
  })
  checkAvailability(@Body() checkAvailabilityDto: CheckAvailabilityDto) {
    return this.availabilityService.checkAvailability(checkAvailabilityDto);
  }

  @Post('bulk-check')
  @ApiOperation({
    summary: 'Check availability for multiple apartments',
  })
  @ApiResponse({
    status: 200,
    description: 'Bulk availability check results',
    type: 'array',
  })
  checkBulkAvailability(@Body() bulkAvailabilityDto: BulkAvailabilityDto) {
    return this.availabilityService.checkBulkAvailability(bulkAvailabilityDto);
  }

  @Get('calendar/:apartmentId')
  @ApiOperation({ summary: 'Get apartment booking calendar' })
  @ApiQuery({
    name: 'startDate',
    required: true,
    type: String,
    description: 'Start date for calendar (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'endDate',
    required: true,
    type: String,
    description: 'End date for calendar (YYYY-MM-DD)',
  })
  @ApiResponse({
    status: 200,
    description: 'Apartment booking calendar',
  })
  getCalendar(
    @Param('apartmentId') apartmentId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.availabilityService.getApartmentCalendar(
      apartmentId,
      new Date(startDate),
      new Date(endDate),
    );
  }
}
