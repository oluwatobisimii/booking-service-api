import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { PaymentStatus, PaymentMethod } from '../../../common/enums';
import { Booking } from '../../bookings/entities/booking.entity';
import { Refund } from './refund.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  paymentReference: string;

  // Add alternative reference field for compatibility
  @Column({ unique: true, nullable: true })
  reference: string;

  @ManyToOne(() => Booking, { nullable: false })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  // Payment Details
  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({ default: 'NGN' })
  currency: string;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  method: PaymentMethod;

  // Gateway Response
  @Column({ nullable: true })
  gatewayReference: string;

  // Add provider reference field for compatibility
  @Column({ nullable: true })
  providerReference: string;

  @Column('json', { nullable: true })
  gatewayResponse: any;

  // Add provider response field for compatibility
  @Column('json', { nullable: true })
  providerResponse: any;

  // Status
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  // Metadata
  @Column({ nullable: true })
  description: string;

  @Column()
  customerEmail: string;

  @Column({ nullable: true })
  customerPhone: string;

  // User relationship
  @Column({ nullable: true })
  userId: string;

  // Timestamps
  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  failedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  refundedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToMany(() => Refund, (refund) => refund.payment)
  refunds: Refund[];

  // Computed properties
  get isSuccessful(): boolean {
    return this.status === PaymentStatus.PAID;
  }

  get canBeRefunded(): boolean {
    return this.status === PaymentStatus.PAID && this.amount > 0;
  }

  get totalRefunded(): number {
    if (!this.refunds) return 0;
    return this.refunds
      .filter((refund) => refund.status === 'completed')
      .reduce((total, refund) => total + Number(refund.amount), 0);
  }

  get refundableAmount(): number {
    return Number(this.amount) - this.totalRefunded;
  }
}
