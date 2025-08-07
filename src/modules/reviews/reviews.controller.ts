import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review' })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  create(@Body() createReviewDto: any) {
    return this.reviewsService.create(createReviewDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all approved reviews' })
  @ApiResponse({ status: 200, description: 'List of reviews' })
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get review by id' })
  @ApiResponse({ status: 200, description: 'Review details' })
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update review' })
  @ApiResponse({ status: 200, description: 'Review updated successfully' })
  update(@Param('id') id: string, @Body() updateReviewDto: any) {
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete review' })
  @ApiResponse({ status: 200, description: 'Review deleted successfully' })
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }

  @Get('apartment/:apartmentId')
  @ApiOperation({ summary: 'Get reviews by apartment' })
  findByApartment(@Param('apartmentId') apartmentId: string) {
    return this.reviewsService.findByApartment(apartmentId);
  }

  @Get('guest/:guestId')
  @ApiOperation({ summary: 'Get reviews by guest' })
  findByGuest(@Param('guestId') guestId: string) {
    return this.reviewsService.findByGuest(guestId);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve review' })
  approve(@Param('id') id: string) {
    return this.reviewsService.approve(id);
  }
}
