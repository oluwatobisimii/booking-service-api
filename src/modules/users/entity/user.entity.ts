import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    type: String,
    format: 'uuid',
    description: 'Unique identifier for the user',
  })
  id: string;

  @Column({ unique: true })
  @ApiProperty({
    type: String,
    description: 'Email address of the user',
    uniqueItems: true,
  })
  email: string;

  @Column()
  @ApiProperty({ type: String, description: 'Hashed password of the user' })
  password: string;

  @Column()
  @ApiProperty({ type: String, description: 'First name of the user' })
  firstName: string;

  @Column()
  @ApiProperty({ type: String, description: 'Last name of the user' })
  lastName: string;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'Phone number of the user',
    nullable: true,
  })
  phoneNumber: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.GUEST,
  })
  @ApiProperty({
    enum: UserRole,
    default: UserRole.GUEST,
    description: 'Role of the user',
  })
  role: UserRole;

  @Column({ default: true })
  @ApiProperty({
    type: Boolean,
    default: true,
    description: 'Indicates if the user is active',
  })
  isActive: boolean;

  @Column({ default: false })
  @ApiProperty({
    type: Boolean,
    default: false,
    description: 'Indicates if the user email is verified',
  })
  emailVerified: boolean;

  @Column({ default: false })
  @ApiProperty({
    type: Boolean,
    default: false,
    description: 'Indicates if the user phone is verified',
  })
  phoneVerified: boolean;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'Avatar URL of the user',
    nullable: true,
  })
  avatar: string;

  @Column({ type: 'date', nullable: true })
  @ApiProperty({
    type: Date,
    description: 'Date of birth of the user',
    nullable: true,
  })
  dateOfBirth: Date;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'Address of the user',
    nullable: true,
  })
  address: string;

  @Column({ unique: true, nullable: true })
  @ApiProperty({
    type: String,
    description: 'Unique referral code for the user',
    nullable: true,
  })
  referralCode: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'referred_by_id' })
  @ApiProperty({
    type: () => User,
    description: 'User who referred this user',
    nullable: true,
  })
  referredBy: User;

  @Column({ type: 'int', default: 0 })
  @ApiProperty({
    type: Number,
    default: 0,
    description: 'Loyalty points of the user',
  })
  loyaltyPoints: number;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    type: Date,
    description: 'Last login date of the user',
    nullable: true,
  })
  lastLogin: Date;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'OTP for email verification',
    nullable: true,
  })
  otp: string;

  @Column({ nullable: true })
  @ApiProperty({
    type: Date,
    description: 'OTP expiry date',
    nullable: true,
  })
  otpExpiry: Date;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'Refresh token for authentication',
    nullable: true,
  })
  refreshToken: string;

  @CreateDateColumn()
  @ApiProperty({ type: Date, description: 'Date when the user was created' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({
    type: Date,
    description: 'Date when the user was last updated',
  })
  updatedAt: Date;

  // Relations will be added later
  // @OneToMany(() => Booking, booking => booking.guest)
  // bookings: Booking[];

  // @OneToMany(() => Review, review => review.guest)
  // reviews: Review[];

  // @OneToMany(() => Payment, payment => payment.user)
  // payments: Payment[];
}
