import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { DiscountType, UserRole } from '../../../common/enums';
import { User } from '../../users/entity/user.entity';

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  // Discount Details
  @Column({
    type: 'enum',
    enum: DiscountType,
  })
  discountType: DiscountType;

  @Column('decimal', { precision: 10, scale: 2 })
  discountValue: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  minBookingAmount: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  maxDiscountAmount: number;

  // Usage Limits
  @Column('int', { nullable: true })
  maxTotalUsage: number;

  @Column('int', { default: 1 })
  maxUsagePerUser: number;

  @Column('int', { default: 0 })
  currentUsage: number;

  // Validity
  @Column('date')
  validFrom: Date;

  @Column('date')
  validTo: Date;

  @Column({ default: true })
  isActive: boolean;

  // Conditions
  @Column('json', { nullable: true })
  applicableApartments: string[]; // apartment IDs

  @Column('int', { default: 1 })
  minNights: number;

  @Column('json', { nullable: true })
  userTypes: UserRole[];

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations will be added later
  // @OneToMany(() => Booking, booking => booking.coupon)
  // bookings: Booking[];
}
