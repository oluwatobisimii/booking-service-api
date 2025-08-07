import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Apartment } from './apartment.entity';

@Entity('apartment_images')
export class ApartmentImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  url: string;

  @Column({ nullable: true })
  publicId: string; // Cloudinary ID

  @Column({ nullable: true })
  caption: string;

  @Column({ default: false })
  isPrimary: boolean;

  @Column('int', { default: 0 })
  order: number;

  @ManyToOne(() => Apartment, (apartment) => apartment.apartmentImages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @CreateDateColumn()
  createdAt: Date;
}
