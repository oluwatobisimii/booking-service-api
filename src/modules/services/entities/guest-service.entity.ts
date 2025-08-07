import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ServiceCategory } from '../../../common/enums';

@Entity('guest_services')
export class GuestService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ServiceCategory,
  })
  category: ServiceCategory;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ nullable: true })
  unit: string; // e.g., "per hour", "per trip", "per load"

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  requiresScheduling: boolean;

  @Column('int', { default: 24 })
  advanceNoticeHours: number;

  @Column('int', { nullable: true })
  maxQuantity: number;

  @Column({ nullable: true })
  icon: string;

  @Column('json', { nullable: true })
  images: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations will be added later
  // @OneToMany(() => BookingService, bookingService => bookingService.service)
  // bookingServices: BookingService[];
}
