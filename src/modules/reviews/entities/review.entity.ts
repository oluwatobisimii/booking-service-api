import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';
import { Apartment } from '../../apartments/entities/apartment.entity';
import { User } from '../../users/entity/user.entity';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Booking, { nullable: false })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @ManyToOne(() => Apartment, { nullable: false })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'guest_id' })
  guest: User;

  // Review Content
  @Column('int')
  rating: number; // 1-5

  @Column({ nullable: true })
  title: string;

  @Column({ type: 'text' })
  comment: string;

  @Column('json', { nullable: true })
  images: string[];

  // Review Categories
  @Column('int', { nullable: true })
  cleanlinessRating: number;

  @Column('int', { nullable: true })
  accuracyRating: number;

  @Column('int', { nullable: true })
  communicationRating: number;

  @Column('int', { nullable: true })
  locationRating: number;

  @Column('int', { nullable: true })
  valueRating: number;

  // Status
  @Column({ default: false })
  isApproved: boolean;

  @Column({ default: true })
  isPublic: boolean;

  // Response
  @Column({ type: 'text', nullable: true })
  adminResponse: string;

  @Column({ type: 'timestamp', nullable: true })
  respondedAt: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'responded_by_id' })
  respondedBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
