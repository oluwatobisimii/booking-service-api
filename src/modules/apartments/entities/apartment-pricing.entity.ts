import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Apartment } from './apartment.entity';

export enum PricingType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  SEASONAL = 'seasonal',
  SPECIAL_EVENT = 'special_event',
}

export enum SeasonType {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  PEAK = 'peak',
}

@Entity('apartment_pricing')
export class ApartmentPricing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: PricingType,
    default: PricingType.DAILY,
  })
  type: PricingType;

  @Column({
    type: 'enum',
    enum: SeasonType,
    nullable: true,
  })
  seasonType: SeasonType;

  @Column('decimal', { precision: 10, scale: 2 })
  basePrice: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  discountPercentage: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  finalPrice: number;

  @Column('date', { nullable: true })
  startDate: Date;

  @Column('date', { nullable: true })
  endDate: Date;

  @Column('int', { default: 1 })
  minimumStay: number;

  @Column('int', { default: 365 })
  maximumStay: number;

  @Column('int', { default: 0 })
  priority: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Apartment, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'apartmentId' })
  apartment: Apartment;

  @Column('uuid')
  apartmentId: string;
}
