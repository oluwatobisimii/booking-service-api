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
import { AmenitiesService } from '../services/amenities.service';
import { AmenityCategory } from '../entities/amenity.entity';
import {
  CreateAmenityDto,
  UpdateAmenityDto,
  AssignAmenityDto,
  BulkAssignAmenitiesDto,
} from '../dto/amenity.dto';

@ApiTags('amenities')
@Controller('amenities')
export class AmenitiesController {
  constructor(private readonly amenitiesService: AmenitiesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new amenity' })
  @ApiResponse({ status: 201, description: 'Amenity created successfully' })
  create(@Body() createAmenityDto: CreateAmenityDto) {
    return this.amenitiesService.create(createAmenityDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all amenities' })
  @ApiQuery({
    name: 'category',
    required: false,
    enum: AmenityCategory,
    description: 'Filter by category',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search amenities by name or description',
  })
  @ApiResponse({ status: 200, description: 'List of amenities' })
  findAll(
    @Query('category') category?: AmenityCategory,
    @Query('search') search?: string,
  ) {
    if (search) {
      return this.amenitiesService.searchAmenities(search);
    }
    if (category) {
      return this.amenitiesService.findByCategory(category);
    }
    return this.amenitiesService.findAll();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get amenities statistics' })
  @ApiResponse({ status: 200, description: 'Amenities statistics' })
  getStats() {
    return this.amenitiesService.getAmenitiesStats();
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get most popular amenities' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of amenities to return',
  })
  @ApiResponse({ status: 200, description: 'Most popular amenities' })
  getMostPopular(@Query('limit') limit?: number) {
    return this.amenitiesService.getMostPopularAmenities(limit || 10);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get amenity by id' })
  @ApiResponse({ status: 200, description: 'Amenity details' })
  findOne(@Param('id') id: string) {
    return this.amenitiesService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update amenity' })
  @ApiResponse({ status: 200, description: 'Amenity updated successfully' })
  update(@Param('id') id: string, @Body() updateAmenityDto: UpdateAmenityDto) {
    return this.amenitiesService.update(id, updateAmenityDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete amenity' })
  @ApiResponse({ status: 200, description: 'Amenity deleted successfully' })
  remove(@Param('id') id: string) {
    return this.amenitiesService.remove(id);
  }
}

@ApiTags('apartment-amenities')
@Controller('apartments/:apartmentId/amenities')
export class ApartmentAmenitiesController {
  constructor(private readonly amenitiesService: AmenitiesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all amenities for an apartment' })
  @ApiResponse({ status: 200, description: 'Apartment amenities' })
  getApartmentAmenities(@Param('apartmentId') apartmentId: string) {
    return this.amenitiesService.getApartmentAmenities(apartmentId);
  }

  @Post()
  @ApiOperation({ summary: 'Assign amenity to apartment' })
  @ApiResponse({ status: 201, description: 'Amenity assigned successfully' })
  assignAmenity(
    @Param('apartmentId') apartmentId: string,
    @Body() assignAmenityDto: AssignAmenityDto,
  ) {
    return this.amenitiesService.assignToApartment(
      apartmentId,
      assignAmenityDto,
    );
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk assign amenities to apartment' })
  @ApiResponse({ status: 201, description: 'Amenities assigned successfully' })
  bulkAssignAmenities(
    @Param('apartmentId') apartmentId: string,
    @Body() bulkAssignDto: BulkAssignAmenitiesDto,
  ) {
    return this.amenitiesService.bulkAssignToApartment(
      apartmentId,
      bulkAssignDto,
    );
  }

  @Put('replace')
  @ApiOperation({ summary: 'Replace all amenities for apartment' })
  @ApiResponse({ status: 200, description: 'Amenities replaced successfully' })
  replaceAmenities(
    @Param('apartmentId') apartmentId: string,
    @Body() bulkAssignDto: BulkAssignAmenitiesDto,
  ) {
    return this.amenitiesService.replaceApartmentAmenities(
      apartmentId,
      bulkAssignDto.amenityIds,
    );
  }

  @Delete(':amenityName')
  @ApiOperation({ summary: 'Remove amenity from apartment' })
  @ApiResponse({ status: 200, description: 'Amenity removed successfully' })
  removeAmenity(
    @Param('apartmentId') apartmentId: string,
    @Param('amenityName') amenityName: string,
  ) {
    return this.amenitiesService.removeFromApartment(apartmentId, amenityName);
  }
}
