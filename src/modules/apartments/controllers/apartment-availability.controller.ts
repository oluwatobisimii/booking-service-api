import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AvailabilityService } from '../services/availability.service';
import {
  CreateAvailabilityDto,
  UpdateAvailabilityDto,
  BulkAvailabilityDto,
} from '../dto/availability.dto';

@ApiTags('apartment-availability')
@Controller('apartments/:apartmentId/availability')
export class ApartmentAvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  @ApiOperation({ summary: 'Create availability for a specific date' })
  @ApiResponse({
    status: 201,
    description: 'Availability created successfully',
  })
  create(
    @Param('apartmentId') apartmentId: string,
    @Body() createAvailabilityDto: CreateAvailabilityDto,
  ) {
    return this.availabilityService.create(apartmentId, createAvailabilityDto);
  }

  @Get('range')
  @ApiOperation({ summary: 'Get availability for a date range' })
  @ApiQuery({ name: 'startDate', type: String, example: '2024-08-01' })
  @ApiQuery({ name: 'endDate', type: String, example: '2024-08-31' })
  @ApiResponse({ status: 200, description: 'Availability data' })
  getDateRange(
    @Param('apartmentId') apartmentId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.availabilityService.findByDateRange(
      apartmentId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('calendar/:year/:month')
  @ApiOperation({ summary: 'Get monthly calendar' })
  @ApiResponse({ status: 200, description: 'Monthly calendar data' })
  getMonthlyCalendar(
    @Param('apartmentId') apartmentId: string,
    @Param('year', ParseIntPipe) year: number,
    @Param('month', ParseIntPipe) month: number,
  ) {
    return this.availabilityService.getMonthlyCalendar(
      apartmentId,
      year,
      month,
    );
  }

  @Get('stats/:year')
  @ApiOperation({ summary: 'Get availability statistics for a year' })
  @ApiResponse({ status: 200, description: 'Availability statistics' })
  getStats(
    @Param('apartmentId') apartmentId: string,
    @Param('year', ParseIntPipe) year: number,
  ) {
    return this.availabilityService.getAvailabilityStats(apartmentId, year);
  }

  @Get(':date')
  @ApiOperation({ summary: 'Get availability for a specific date' })
  @ApiResponse({ status: 200, description: 'Availability data' })
  getByDate(
    @Param('apartmentId') apartmentId: string,
    @Param('date') date: string,
  ) {
    return this.availabilityService.findByDate(apartmentId, new Date(date));
  }

  @Put(':date')
  @ApiOperation({ summary: 'Update availability for a specific date' })
  @ApiResponse({
    status: 200,
    description: 'Availability updated successfully',
  })
  update(
    @Param('apartmentId') apartmentId: string,
    @Param('date') date: string,
    @Body() updateAvailabilityDto: UpdateAvailabilityDto,
  ) {
    return this.availabilityService.update(
      apartmentId,
      new Date(date),
      updateAvailabilityDto,
    );
  }

  @Delete(':date')
  @ApiOperation({ summary: 'Delete availability for a specific date' })
  @ApiResponse({
    status: 200,
    description: 'Availability deleted successfully',
  })
  remove(
    @Param('apartmentId') apartmentId: string,
    @Param('date') date: string,
  ) {
    return this.availabilityService.remove(apartmentId, new Date(date));
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk update availability for a date range' })
  @ApiResponse({
    status: 201,
    description: 'Availability updated successfully',
  })
  bulkUpdate(
    @Param('apartmentId') apartmentId: string,
    @Body() bulkAvailabilityDto: BulkAvailabilityDto,
  ) {
    return this.availabilityService.bulkUpdate(
      apartmentId,
      bulkAvailabilityDto,
    );
  }

  @Post('block')
  @ApiOperation({ summary: 'Block dates for maintenance or other reasons' })
  @ApiResponse({ status: 201, description: 'Dates blocked successfully' })
  blockDates(
    @Param('apartmentId') apartmentId: string,
    @Body() bulkAvailabilityDto: BulkAvailabilityDto,
  ) {
    return this.availabilityService.blockDates(
      apartmentId,
      bulkAvailabilityDto.startDate,
      bulkAvailabilityDto.endDate,
      bulkAvailabilityDto.notes,
    );
  }

  @Get('check/available')
  @ApiOperation({ summary: 'Check if apartment is available for date range' })
  @ApiQuery({ name: 'startDate', type: String, example: '2024-08-01' })
  @ApiQuery({ name: 'endDate', type: String, example: '2024-08-31' })
  @ApiResponse({ status: 200, description: 'Availability check result' })
  checkAvailability(
    @Param('apartmentId') apartmentId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.availabilityService.isAvailable(
      apartmentId,
      new Date(startDate),
      new Date(endDate),
    );
  }
}
