import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApartmentImage } from '../entities/apartment-image.entity';
import { ApartmentVideo } from '../entities/apartment-video.entity';
import { Apartment } from '../entities/apartment.entity';
import {
  AddImageDto,
  AddVideoDto,
  UpdateImageDto,
  UpdateVideoDto,
  BulkMediaDto,
} from '../dto/media.dto';

@Injectable()
export class ApartmentMediaService {
  constructor(
    @InjectRepository(ApartmentImage)
    private readonly imageRepository: Repository<ApartmentImage>,
    @InjectRepository(ApartmentVideo)
    private readonly videoRepository: Repository<ApartmentVideo>,
    @InjectRepository(Apartment)
    private readonly apartmentRepository: Repository<Apartment>,
  ) {}

  /**
   * Add an image to an apartment
   */
  async addImage(
    apartmentId: string,
    addImageDto: AddImageDto,
  ): Promise<ApartmentImage> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    // If this is marked as primary, unset other primary images
    if (addImageDto.isPrimary) {
      await this.imageRepository
        .createQueryBuilder()
        .update(ApartmentImage)
        .set({ isPrimary: false })
        .where('apartment.id = :apartmentId AND isPrimary = :isPrimary', {
          apartmentId,
          isPrimary: true,
        })
        .execute();
    }

    const image = this.imageRepository.create({
      url: addImageDto.url,
      caption: addImageDto.description,
      isPrimary: addImageDto.isPrimary || false,
      order: addImageDto.sortOrder || 0,
      apartment,
    });

    return this.imageRepository.save(image);
  }

  /**
   * Get all images for an apartment
   */
  async getImages(apartmentId: string): Promise<ApartmentImage[]> {
    return this.imageRepository.find({
      where: { apartment: { id: apartmentId } },
      order: { order: 'ASC', createdAt: 'ASC' },
    });
  }

  /**
   * Update an image
   */
  async updateImage(
    imageId: string,
    updateImageDto: UpdateImageDto,
  ): Promise<ApartmentImage> {
    const image = await this.imageRepository.findOne({
      where: { id: imageId },
      relations: ['apartment'],
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    // If this is being set as primary, unset other primary images
    if (updateImageDto.isPrimary) {
      await this.imageRepository
        .createQueryBuilder()
        .update(ApartmentImage)
        .set({ isPrimary: false })
        .where('apartment.id = :apartmentId AND isPrimary = :isPrimary', {
          apartmentId: image.apartment.id,
          isPrimary: true,
        })
        .execute();
    }

    Object.assign(image, {
      url: updateImageDto.url || image.url,
      caption: updateImageDto.description || image.caption,
      isPrimary: updateImageDto.isPrimary ?? image.isPrimary,
      order: updateImageDto.sortOrder ?? image.order,
    });

    return this.imageRepository.save(image);
  }

  /**
   * Delete an image
   */
  async deleteImage(imageId: string): Promise<void> {
    const result = await this.imageRepository.delete(imageId);
    if (result.affected === 0) {
      throw new NotFoundException('Image not found');
    }
  }

  /**
   * Add a video to an apartment
   */
  async addVideo(
    apartmentId: string,
    addVideoDto: AddVideoDto,
  ): Promise<ApartmentVideo> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    const video = this.videoRepository.create({
      url: addVideoDto.url,
      title: addVideoDto.title,
      apartment,
    });

    return this.videoRepository.save(video);
  }

  /**
   * Get all videos for an apartment
   */
  async getVideos(apartmentId: string): Promise<ApartmentVideo[]> {
    return this.videoRepository.find({
      where: { apartment: { id: apartmentId } },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Update a video
   */
  async updateVideo(
    videoId: string,
    updateVideoDto: UpdateVideoDto,
  ): Promise<ApartmentVideo> {
    const video = await this.videoRepository.findOne({
      where: { id: videoId },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    Object.assign(video, {
      url: updateVideoDto.url || video.url,
      title: updateVideoDto.title || video.title,
    });

    return this.videoRepository.save(video);
  }

  /**
   * Delete a video
   */
  async deleteVideo(videoId: string): Promise<void> {
    const result = await this.videoRepository.delete(videoId);
    if (result.affected === 0) {
      throw new NotFoundException('Video not found');
    }
  }

  /**
   * Get all media for an apartment
   */
  async getAllMedia(apartmentId: string): Promise<{
    images: ApartmentImage[];
    videos: ApartmentVideo[];
  }> {
    const [images, videos] = await Promise.all([
      this.getImages(apartmentId),
      this.getVideos(apartmentId),
    ]);

    return { images, videos };
  }

  /**
   * Bulk add media to an apartment
   */
  async bulkAddMedia(
    apartmentId: string,
    bulkMediaDto: BulkMediaDto,
  ): Promise<{
    images: ApartmentImage[];
    videos: ApartmentVideo[];
  }> {
    // Check if apartment exists
    const apartment = await this.apartmentRepository.findOne({
      where: { id: apartmentId },
    });
    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    const addedImages: ApartmentImage[] = [];
    const addedVideos: ApartmentVideo[] = [];

    // Add images
    if (bulkMediaDto.images && bulkMediaDto.images.length > 0) {
      for (const imageDto of bulkMediaDto.images) {
        const image = await this.addImage(apartmentId, imageDto);
        addedImages.push(image);
      }
    }

    // Add videos
    if (bulkMediaDto.videos && bulkMediaDto.videos.length > 0) {
      for (const videoDto of bulkMediaDto.videos) {
        const video = await this.addVideo(apartmentId, videoDto);
        addedVideos.push(video);
      }
    }

    return {
      images: addedImages,
      videos: addedVideos,
    };
  }

  /**
   * Delete all media for an apartment
   */
  async deleteAllMedia(apartmentId: string): Promise<void> {
    await Promise.all([
      this.imageRepository
        .createQueryBuilder()
        .delete()
        .from(ApartmentImage)
        .where('apartment.id = :apartmentId', { apartmentId })
        .execute(),
      this.videoRepository
        .createQueryBuilder()
        .delete()
        .from(ApartmentVideo)
        .where('apartment.id = :apartmentId', { apartmentId })
        .execute(),
    ]);
  }

  /**
   * Reorder images
   */
  async reorderImages(
    apartmentId: string,
    imageOrders: Array<{ id: string; sortOrder: number }>,
  ): Promise<ApartmentImage[]> {
    for (const orderInfo of imageOrders) {
      await this.imageRepository.update(orderInfo.id, {
        order: orderInfo.sortOrder,
      });
    }

    return this.getImages(apartmentId);
  }

  /**
   * Set primary image
   */
  async setPrimaryImage(
    apartmentId: string,
    imageId: string,
  ): Promise<ApartmentImage> {
    // Unset current primary image
    await this.imageRepository
      .createQueryBuilder()
      .update(ApartmentImage)
      .set({ isPrimary: false })
      .where('apartment.id = :apartmentId AND isPrimary = :isPrimary', {
        apartmentId,
        isPrimary: true,
      })
      .execute();

    // Set new primary image
    const image = await this.imageRepository.findOne({
      where: { id: imageId, apartment: { id: apartmentId } },
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    image.isPrimary = true;
    return this.imageRepository.save(image);
  }

  /**
   * Get media statistics
   */
  async getMediaStats(apartmentId: string) {
    const [imageCount, videoCount] = await Promise.all([
      this.imageRepository.count({
        where: { apartment: { id: apartmentId } },
      }),
      this.videoRepository.count({
        where: { apartment: { id: apartmentId } },
      }),
    ]);

    return {
      totalImages: imageCount,
      totalVideos: videoCount,
      totalMedia: imageCount + videoCount,
    };
  }
}
