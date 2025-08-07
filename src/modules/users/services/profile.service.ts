import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';
import { UpdateProfileDto, UserResponseDto } from '../dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['referredBy'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return new UserResponseDto(user);
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update the user with new profile data
    Object.assign(user, updateProfileDto);

    const updatedUser = await this.userRepository.save(user);
    return new UserResponseDto(updatedUser);
  }

  /**
   * Upload and update user avatar
   */
  async updateAvatar(
    userId: string,
    avatarUrl: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.avatar = avatarUrl;
    const updatedUser = await this.userRepository.save(user);
    return new UserResponseDto(updatedUser);
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['referredBy'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get referral count
    const referralCount = await this.userRepository.count({
      where: { referredBy: { id: userId } },
    });

    return {
      loyaltyPoints: user.loyaltyPoints,
      referralCount,
      memberSince: user.createdAt,
      lastLogin: user.lastLogin,
    };
  }

  /**
   * Delete user profile (soft delete by deactivating)
   */
  async deleteProfile(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isActive = false;
    await this.userRepository.save(user);
  }
}
