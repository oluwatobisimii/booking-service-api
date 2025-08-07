import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApartmentMediaService } from '../services/apartment-media.service';
import {
  AddImageDto,
  AddVideoDto,
  UpdateImageDto,
  UpdateVideoDto,
  BulkMediaDto,
} from '../dto/media.dto';

@ApiTags('apartment-media')
@Controller('apartments/:apartmentId/media')
export class ApartmentMediaController {
  constructor(private readonly mediaService: ApartmentMediaService) {}

  @Get()
  @ApiOperation({ summary: 'Get all media for an apartment' })
  @ApiResponse({ status: 200, description: 'Media data' })
  getAllMedia(@Param('apartmentId') apartmentId: string) {
    return this.mediaService.getAllMedia(apartmentId);
  }

  @Get('images')
  @ApiOperation({ summary: 'Get all images for an apartment' })
  @ApiResponse({ status: 200, description: 'Images data' })
  getImages(@Param('apartmentId') apartmentId: string) {
    return this.mediaService.getImages(apartmentId);
  }

  @Get('videos')
  @ApiOperation({ summary: 'Get all videos for an apartment' })
  @ApiResponse({ status: 200, description: 'Videos data' })
  getVideos(@Param('apartmentId') apartmentId: string) {
    return this.mediaService.getVideos(apartmentId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get media statistics' })
  @ApiResponse({ status: 200, description: 'Media statistics' })
  getStats(@Param('apartmentId') apartmentId: string) {
    return this.mediaService.getMediaStats(apartmentId);
  }

  @Post('images')
  @ApiOperation({ summary: 'Add an image to apartment' })
  @ApiResponse({ status: 201, description: 'Image added successfully' })
  addImage(
    @Param('apartmentId') apartmentId: string,
    @Body() addImageDto: AddImageDto,
  ) {
    return this.mediaService.addImage(apartmentId, addImageDto);
  }

  @Post('videos')
  @ApiOperation({ summary: 'Add a video to apartment' })
  @ApiResponse({ status: 201, description: 'Video added successfully' })
  addVideo(
    @Param('apartmentId') apartmentId: string,
    @Body() addVideoDto: AddVideoDto,
  ) {
    return this.mediaService.addVideo(apartmentId, addVideoDto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk add media to apartment' })
  @ApiResponse({ status: 201, description: 'Media added successfully' })
  bulkAddMedia(
    @Param('apartmentId') apartmentId: string,
    @Body() bulkMediaDto: BulkMediaDto,
  ) {
    return this.mediaService.bulkAddMedia(apartmentId, bulkMediaDto);
  }

  @Put('images/:imageId')
  @ApiOperation({ summary: 'Update an image' })
  @ApiResponse({ status: 200, description: 'Image updated successfully' })
  updateImage(
    @Param('imageId') imageId: string,
    @Body() updateImageDto: UpdateImageDto,
  ) {
    return this.mediaService.updateImage(imageId, updateImageDto);
  }

  @Put('videos/:videoId')
  @ApiOperation({ summary: 'Update a video' })
  @ApiResponse({ status: 200, description: 'Video updated successfully' })
  updateVideo(
    @Param('videoId') videoId: string,
    @Body() updateVideoDto: UpdateVideoDto,
  ) {
    return this.mediaService.updateVideo(videoId, updateVideoDto);
  }

  @Put('images/reorder')
  @ApiOperation({ summary: 'Reorder images' })
  @ApiResponse({ status: 200, description: 'Images reordered successfully' })
  reorderImages(
    @Param('apartmentId') apartmentId: string,
    @Body() imageOrders: Array<{ id: string; sortOrder: number }>,
  ) {
    return this.mediaService.reorderImages(apartmentId, imageOrders);
  }

  @Put('images/:imageId/primary')
  @ApiOperation({ summary: 'Set image as primary' })
  @ApiResponse({ status: 200, description: 'Primary image set successfully' })
  setPrimaryImage(
    @Param('apartmentId') apartmentId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.mediaService.setPrimaryImage(apartmentId, imageId);
  }

  @Delete('images/:imageId')
  @ApiOperation({ summary: 'Delete an image' })
  @ApiResponse({ status: 200, description: 'Image deleted successfully' })
  deleteImage(@Param('imageId') imageId: string) {
    return this.mediaService.deleteImage(imageId);
  }

  @Delete('videos/:videoId')
  @ApiOperation({ summary: 'Delete a video' })
  @ApiResponse({ status: 200, description: 'Video deleted successfully' })
  deleteVideo(@Param('videoId') videoId: string) {
    return this.mediaService.deleteVideo(videoId);
  }

  @Delete('all')
  @ApiOperation({ summary: 'Delete all media for apartment' })
  @ApiResponse({ status: 200, description: 'All media deleted successfully' })
  deleteAllMedia(@Param('apartmentId') apartmentId: string) {
    return this.mediaService.deleteAllMedia(apartmentId);
  }
}
