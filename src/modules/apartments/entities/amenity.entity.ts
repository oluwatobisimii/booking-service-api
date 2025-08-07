import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AmenityCategory {
  KITCHEN = 'kitchen',
  BATHROOM = 'bathroom',
  BEDROOM = 'bedroom',
  LIVING_ROOM = 'living_room',
  OUTDOOR = 'outdoor',
  TECHNOLOGY = 'technology',
  SAFETY = 'safety',
  ACCESSIBILITY = 'accessibility',
  LAUNDRY = 'laundry',
  GENERAL = 'general',
}

@Entity('amenities')
export class Amenity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: AmenityCategory,
    default: AmenityCategory.GENERAL,
  })
  category: AmenityCategory;

  @Column({ length: 100, nullable: true })
  icon: string;

  @Column({ default: true })
  isActive: boolean;

  @Column('int', { default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
