import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApartmentStatus, ApartmentType } from '../../../common/enums';
import { ApartmentImage } from './apartment-image.entity';
import { ApartmentVideo } from './apartment-video.entity';
import { ApartmentAmenity } from './apartment-amenity.entity';

@Entity('apartments')
export class Apartment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  shortDescription: string;

  @Column({
    type: 'enum',
    enum: ApartmentType,
    default: ApartmentType.TWO_BEDROOM,
  })
  type: ApartmentType;

  @Column({
    type: 'enum',
    enum: ApartmentStatus,
    default: ApartmentStatus.AVAILABLE,
  })
  status: ApartmentStatus;

  @Column('int')
  maxOccupancy: number;

  @Column('int')
  bedrooms: number;

  @Column('int')
  bathrooms: number;

  @Column('decimal', { precision: 8, scale: 2, nullable: true })
  area: number; // in square meters

  @Column('int', { default: 1 })
  floor: number;

  @Column({ length: 20, nullable: true })
  apartmentNumber: string;

  // Pricing
  @Column('decimal', { precision: 10, scale: 2 })
  pricePerNight: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  pricePerWeek: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  pricePerMonth: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  securityDeposit: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  extraGuestFee: number;

  // Features & Rules
  @Column('json', { nullable: true })
  features: string[];

  @Column({ default: false })
  petsAllowed: boolean;

  @Column({ default: false })
  smokingAllowed: boolean;

  @Column({ default: false })
  partiesAllowed: boolean;

  @Column({ length: 10, default: '15:00' })
  checkInTime: string;

  @Column({ length: 10, default: '11:00' })
  checkOutTime: string;

  // Availability & Status
  @Column({ default: true })
  isActive: boolean;

  @Column({ default: true })
  isAvailable: boolean;

  @Column('int', { default: 0 })
  priority: number;

  // Legacy fields (for backward compatibility)
  @Column('int', { nullable: true })
  maxGuests: number;

  @Column('decimal', { precision: 8, scale: 2, nullable: true })
  size: number; // in square meters

  @Column('json', { nullable: true })
  amenities: string[];

  @Column('json', { nullable: true })
  images: string[];

  @Column({ length: 255, nullable: true })
  address: string;

  @Column('decimal', { precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8, nullable: true })
  longitude: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => ApartmentImage, (image) => image.apartment)
  apartmentImages: ApartmentImage[];

  @OneToMany(() => ApartmentVideo, (video) => video.apartment)
  videos: ApartmentVideo[];

  @OneToMany(() => ApartmentAmenity, (amenity) => amenity.apartment)
  apartmentAmenities: ApartmentAmenity[];

  // Relations will be added later when those entities are created
  // @OneToMany(() => Booking, booking => booking.apartment)
  // bookings: Booking[];

  // @OneToMany(() => Review, review => review.apartment)
  // reviews: Review[];

  // New relations for availability and pricing
  availabilities: any[]; // Will be properly typed when import is added
  pricingRules: any[]; // Will be properly typed when import is added
}
