import { ApiProperty } from '@nestjs/swagger';
import { User } from '../entity/user.entity';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  phoneNumber?: string;

  @ApiProperty()
  role: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  emailVerified: boolean;

  @ApiProperty()
  phoneVerified: boolean;

  @ApiProperty()
  avatar?: string;

  @ApiProperty()
  dateOfBirth?: Date;

  @ApiProperty()
  address?: string;

  @ApiProperty()
  referralCode?: string;

  @ApiProperty()
  loyaltyPoints: number;

  @ApiProperty()
  lastLogin?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.phoneNumber = user.phoneNumber;
    this.role = user.role;
    this.isActive = user.isActive;
    this.emailVerified = user.emailVerified;
    this.phoneVerified = user.phoneVerified;
    this.avatar = user.avatar;
    this.dateOfBirth = user.dateOfBirth;
    this.address = user.address;
    this.referralCode = user.referralCode;
    this.loyaltyPoints = user.loyaltyPoints;
    this.lastLogin = user.lastLogin;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}
