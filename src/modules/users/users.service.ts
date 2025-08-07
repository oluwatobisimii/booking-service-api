import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entity';
import { CreateUserInterface } from '../auth/interface/create-user.interface';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserInterface): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    return await this.userRepository.save(user);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const userData = {
      ...createUserDto,
      name: `${createUserDto.firstName} ${createUserDto.lastName}`,
      isActive: true,
      emailVerified: false,
      phoneVerified: false,
      loyaltyPoints: 0,
    };

    if (createUserDto.dateOfBirth) {
      (userData as any).dateOfBirth = new Date(createUserDto.dateOfBirth);
    }

    const user = this.userRepository.create(userData);
    return await this.userRepository.save(user);
  }

  async createWithFullData(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return await this.userRepository.save(user);
  }

  async findAll(
    paginationDto?: PaginationDto,
    search?: string,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const { page = 1, limit = 10 } = paginationDto || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.isActive = :isActive', { isActive: true });

    if (search) {
      queryBuilder.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [users, total] = await queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const userResponses = users.map((user) => new UserResponseDto(user));

    return new PaginatedResponseDto(userResponses, total, page, limit);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findById(id: string): Promise<User> {
    return this.findOne(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async findByRefreshToken(refreshToken: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { refreshToken } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Handle date conversion
    if (updateUserDto.dateOfBirth) {
      updateUserDto.dateOfBirth = new Date(updateUserDto.dateOfBirth) as any;
    }

    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
  }

  async updateByEmail(email: string, userUpdate: Partial<User>): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    Object.assign(user, userUpdate);
    return await this.userRepository.save(user);
  }

  async updateUser(user: User): Promise<User> {
    return await this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    // Soft delete by setting isActive to false
    user.isActive = false;
    await this.userRepository.save(user);
  }

  async verifyEmail(id: string): Promise<User> {
    const user = await this.findOne(id);
    user.emailVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    return await this.userRepository.save(user);
  }

  async verifyPhone(id: string): Promise<User> {
    const user = await this.findOne(id);
    user.phoneVerified = true;
    return await this.userRepository.save(user);
  }

  async toggleStatus(id: string): Promise<User> {
    const user = await this.findOne(id);
    user.isActive = !user.isActive;
    return await this.userRepository.save(user);
  }

  async getUserAnalytics(id: string) {
    const user = await this.findOne(id);

    // Get referral count
    const referralCount = await this.userRepository.count({
      where: { referredBy: { id } },
    });

    // Calculate user activity metrics
    const daysSinceJoined = Math.floor(
      (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    return {
      userId: user.id,
      memberSince: user.createdAt,
      daysSinceJoined,
      loyaltyPoints: user.loyaltyPoints,
      referralCount,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      lastLogin: user.lastLogin,
      totalLogins: 0, // This would need separate tracking
    };
  }

  async sanitizeUser(user: User): Promise<Partial<User>> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, otp, otpExpiry, refreshToken, ...sanitizedUser } = user;
    return sanitizedUser;
  }
}
