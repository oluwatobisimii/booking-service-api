import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PricingService } from '../services/pricing.service';
import { PricingType, SeasonType } from '../entities/apartment-pricing.entity';
import { CreatePricingDto, UpdatePricingDto } from '../dto/pricing.dto';

@ApiTags('apartment-pricing')
@Controller('apartments/:apartmentId/pricing')
export class ApartmentPricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new pricing rule' })
  @ApiResponse({
    status: 201,
    description: 'Pricing rule created successfully',
  })
  create(
    @Param('apartmentId') apartmentId: string,
    @Body() createPricingDto: CreatePricingDto,
  ) {
    return this.pricingService.create(apartmentId, createPricingDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all pricing rules for apartment' })
  @ApiResponse({ status: 200, description: 'Pricing rules' })
  findByApartment(@Param('apartmentId') apartmentId: string) {
    return this.pricingService.findByApartment(apartmentId);
  }

  @Get('seasonal')
  @ApiOperation({ summary: 'Get seasonal pricing for apartment' })
  @ApiResponse({ status: 200, description: 'Seasonal pricing rules' })
  getSeasonalPricing(@Param('apartmentId') apartmentId: string) {
    return this.pricingService.getSeasonalPricing(apartmentId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get pricing statistics' })
  @ApiResponse({ status: 200, description: 'Pricing statistics' })
  getStats(@Param('apartmentId') apartmentId: string) {
    return this.pricingService.getPricingStats(apartmentId);
  }

  @Get('calculate')
  @ApiOperation({ summary: 'Calculate price for a specific date' })
  @ApiQuery({ name: 'date', type: String, example: '2024-08-15' })
  @ApiQuery({
    name: 'type',
    enum: PricingType,
    required: false,
    example: PricingType.DAILY,
  })
  @ApiResponse({ status: 200, description: 'Calculated price' })
  calculatePrice(
    @Param('apartmentId') apartmentId: string,
    @Query('date') date: string,
    @Query('type') type?: PricingType,
  ) {
    return this.pricingService.calculatePrice(
      apartmentId,
      new Date(date),
      type || PricingType.DAILY,
    );
  }

  @Get('calculate/range')
  @ApiOperation({ summary: 'Calculate price for a date range' })
  @ApiQuery({ name: 'startDate', type: String, example: '2024-08-01' })
  @ApiQuery({ name: 'endDate', type: String, example: '2024-08-31' })
  @ApiQuery({
    name: 'type',
    enum: PricingType,
    required: false,
    example: PricingType.DAILY,
  })
  @ApiResponse({ status: 200, description: 'Calculated price range' })
  calculateRangePrice(
    @Param('apartmentId') apartmentId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('type') type?: PricingType,
  ) {
    return this.pricingService.calculateRangePrice(
      apartmentId,
      new Date(startDate),
      new Date(endDate),
      type || PricingType.DAILY,
    );
  }

  @Post('seasonal')
  @ApiOperation({ summary: 'Create seasonal pricing' })
  @ApiResponse({
    status: 201,
    description: 'Seasonal pricing created successfully',
  })
  createSeasonalPricing(
    @Param('apartmentId') apartmentId: string,
    @Body()
    seasonalData: {
      seasonType: SeasonType;
      basePrice: number;
      startDate: string;
      endDate: string;
      discountPercentage?: number;
    },
  ) {
    return this.pricingService.createSeasonalPricing(
      apartmentId,
      seasonalData.seasonType,
      seasonalData.basePrice,
      new Date(seasonalData.startDate),
      new Date(seasonalData.endDate),
      seasonalData.discountPercentage,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pricing rule by id' })
  @ApiResponse({ status: 200, description: 'Pricing rule details' })
  findOne(@Param('id') id: string) {
    return this.pricingService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update pricing rule' })
  @ApiResponse({
    status: 200,
    description: 'Pricing rule updated successfully',
  })
  update(@Param('id') id: string, @Body() updatePricingDto: UpdatePricingDto) {
    return this.pricingService.update(id, updatePricingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete pricing rule' })
  @ApiResponse({
    status: 200,
    description: 'Pricing rule deleted successfully',
  })
  remove(@Param('id') id: string) {
    return this.pricingService.remove(id);
  }
}
