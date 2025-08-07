import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
  ) {}

  async create(createReviewDto: any): Promise<Review> {
    const review = this.reviewRepository.create(createReviewDto);
    const savedReview = await this.reviewRepository.save(review);
    return Array.isArray(savedReview) ? savedReview[0] : savedReview;
  }

  async findAll(): Promise<Review[]> {
    return await this.reviewRepository.find({
      relations: ['booking', 'apartment', 'guest'],
      where: { isApproved: true, isPublic: true },
    });
  }

  async findOne(id: string): Promise<Review> {
    return await this.reviewRepository.findOne({
      where: { id },
      relations: ['booking', 'apartment', 'guest'],
    });
  }

  async update(id: string, updateReviewDto: any): Promise<Review> {
    await this.reviewRepository.update(id, updateReviewDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.reviewRepository.softDelete(id);
  }

  async findByApartment(apartmentId: string): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: {
        apartment: { id: apartmentId },
        isApproved: true,
        isPublic: true,
      },
      relations: ['guest'],
    });
  }

  async findByGuest(guestId: string): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: { guest: { id: guestId } },
      relations: ['apartment', 'booking'],
    });
  }

  async approve(id: string): Promise<Review> {
    await this.reviewRepository.update(id, { isApproved: true });
    return this.findOne(id);
  }
}
