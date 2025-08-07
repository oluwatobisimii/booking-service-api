import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Apartment } from './apartment.entity';

export enum AvailabilityStatus {
  AVAILABLE = 'available',
  BLOCKED = 'blocked',
  RESERVED = 'reserved',
  MAINTENANCE = 'maintenance',
}

@Entity('apartment_availability')
@Index(['apartment', 'date'], { unique: true })
export class ApartmentAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('date')
  date: Date;

  @Column({
    type: 'enum',
    enum: AvailabilityStatus,
    default: AvailabilityStatus.AVAILABLE,
  })
  status: AvailabilityStatus;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  priceOverride: number;

  @Column({ default: 1 })
  minimumStay: number;

  @Column({ default: 365 })
  maximumStay: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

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
