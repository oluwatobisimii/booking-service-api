import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BookingStatus, PaymentStatus } from '../../../common/enums';
import { User } from '../../users/entity/user.entity';
import { Apartment } from '../../apartments/entities/apartment.entity';
import { BookingService } from './booking-service.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  bookingCode: string; // Auto-generated unique code

  // Guest Information
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'guest_id' })
  guest: User;

  @Column()
  guestEmail: string;

  @Column({ nullable: true })
  guestPhone: string;

  @Column()
  guestName: string;

  @Column('int')
  numberOfGuests: number;

  // Booking Details
  @ManyToOne(() => Apartment, { nullable: false })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @Column('date')
  checkInDate: Date;

  @Column('date')
  checkOutDate: Date;

  @Column('int')
  nights: number; // calculated field

  // Pricing
  @Column('decimal', { precision: 10, scale: 2 })
  basePrice: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  extraGuestFees: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  serviceCharges: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  taxAmount: number;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  securityDeposit: number;

  // Status
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  paymentStatus: PaymentStatus;

  // Coupon & Referral
  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  referralDiscount: number;

  // Special Requests
  @Column({ type: 'text', nullable: true })
  specialRequests: string;

  @Column({ type: 'text', nullable: true })
  notes: string; // admin notes

  // Timestamps
  @CreateDateColumn()
  bookedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => BookingService, (bookingService) => bookingService.booking)
  services: BookingService[];

  // Relations will be added later when those entities are created
  // @ManyToOne(() => Coupon, { nullable: true })
  // @JoinColumn({ name: 'coupon_id' })
  // coupon: Coupon;

  // @OneToMany(() => Payment, payment => payment.booking)
  // payments: Payment[];

  // @OneToMany(() => Review, review => review.booking)
  // reviews: Review[];
}
