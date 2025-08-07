import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApartmentsService } from './apartments.service';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';

@ApiTags('apartments')
@Controller('apartments')
export class ApartmentsController {
  constructor(private readonly apartmentsService: ApartmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new apartment' })
  @ApiResponse({ status: 201, description: 'Apartment created successfully' })
  create(@Body() createApartmentDto: CreateApartmentDto) {
    return this.apartmentsService.create(createApartmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all apartments with optional filters' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by name or description',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by status',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    type: String,
    description: 'Filter by apartment type',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    type: Number,
    description: 'Minimum price filter',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    type: Number,
    description: 'Maximum price filter',
  })
  @ApiQuery({
    name: 'bedrooms',
    required: false,
    type: Number,
    description: 'Number of bedrooms',
  })
  @ApiQuery({
    name: 'bathrooms',
    required: false,
    type: Number,
    description: 'Number of bathrooms',
  })
  @ApiResponse({ status: 200, description: 'List of apartments' })
  findAll(@Query() query: any) {
    return this.apartmentsService.findAll(query);
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured apartments' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of apartments to return',
  })
  @ApiResponse({ status: 200, description: 'Featured apartments' })
  getFeatured(@Query('limit') limit?: number) {
    return this.apartmentsService.getFeatured(limit || 6);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search apartments with advanced filters' })
  @ApiQuery({
    name: 'checkIn',
    required: false,
    type: String,
    description: 'Check-in date',
  })
  @ApiQuery({
    name: 'checkOut',
    required: false,
    type: String,
    description: 'Check-out date',
  })
  @ApiQuery({
    name: 'guests',
    required: false,
    type: Number,
    description: 'Number of guests',
  })
  @ApiQuery({
    name: 'amenities',
    required: false,
    type: String,
    description: 'Comma-separated amenity names',
  })
  @ApiResponse({ status: 200, description: 'Search results' })
  search(@Query() searchParams: any) {
    return this.apartmentsService.search(searchParams);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get apartments statistics' })
  @ApiResponse({ status: 200, description: 'Apartments statistics' })
  getStats() {
    return this.apartmentsService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get apartment by id with full details' })
  @ApiResponse({ status: 200, description: 'Apartment details' })
  findOne(@Param('id') id: string) {
    return this.apartmentsService.findOne(id);
  }

  @Get(':id/summary')
  @ApiOperation({ summary: 'Get apartment summary' })
  @ApiResponse({ status: 200, description: 'Apartment summary' })
  getSummary(@Param('id') id: string) {
    return this.apartmentsService.getSummary(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update apartment' })
  @ApiResponse({ status: 200, description: 'Apartment updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateApartmentDto: UpdateApartmentDto,
  ) {
    return this.apartmentsService.update(id, updateApartmentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete apartment' })
  @ApiResponse({ status: 200, description: 'Apartment deleted successfully' })
  remove(@Param('id') id: string) {
    return this.apartmentsService.remove(id);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate an apartment' })
  @ApiResponse({
    status: 201,
    description: 'Apartment duplicated successfully',
  })
  duplicate(@Param('id') id: string) {
    return this.apartmentsService.duplicate(id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle apartment active status' })
  @ApiResponse({ status: 200, description: 'Status toggled successfully' })
  toggleStatus(@Param('id') id: string) {
    return this.apartmentsService.toggleStatus(id);
  }

  @Patch(':id/toggle-availability')
  @ApiOperation({ summary: 'Toggle apartment availability' })
  @ApiResponse({
    status: 200,
    description: 'Availability toggled successfully',
  })
  toggleAvailability(@Param('id') id: string) {
    return this.apartmentsService.toggleAvailability(id);
  }

  // Legacy endpoints for backward compatibility
  @Post(':id/images')
  @ApiOperation({ summary: 'Add image to apartment (legacy)' })
  @UseInterceptors(FilesInterceptor('files'))
  addImage(@Param('id') id: string, @Body() imageData: any) {
    return this.apartmentsService.addImage(id, imageData);
  }

  @Post(':id/videos')
  @ApiOperation({ summary: 'Add video to apartment (legacy)' })
  addVideo(@Param('id') id: string, @Body() videoData: any) {
    return this.apartmentsService.addVideo(id, videoData);
  }

  @Post(':id/amenities')
  @ApiOperation({ summary: 'Add amenity to apartment (legacy)' })
  addAmenity(@Param('id') id: string, @Body() amenityData: any) {
    return this.apartmentsService.addAmenity(id, amenityData);
  }
}
