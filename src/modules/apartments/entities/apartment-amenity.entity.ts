import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Apartment } from './apartment.entity';

@Entity('apartment_amenities')
export class ApartmentAmenity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  icon: string;

  @Column({ nullable: true })
  category: string; // e.g., "Kitchen", "Bedroom", "Bathroom"

  @ManyToOne(() => Apartment, (apartment) => apartment.apartmentAmenities, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;
}
