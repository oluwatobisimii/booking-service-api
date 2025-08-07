import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('tasks')
export class Task {
  @ApiProperty({
    example: 'a3f1c2d4-5678-4e9b-8a2c-123456789abc',
    description: 'Unique identifier for the task',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: 'Buy groceries',
    description: 'Title of the task',
    maxLength: 255,
  })
  @Column({ length: 255 })
  title: string;

  @ApiProperty({
    example: 'Milk, eggs, bread',
    description: 'Detailed description of the task',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({
    example: false,
    description: 'Task completion status',
    default: false,
  })
  @Column({ default: false })
  completed: boolean;

  @ApiProperty({
    example: '2024-06-01T12:00:00.000Z',
    description: 'Task creation timestamp',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    example: '2024-06-01T12:00:00.000Z',
    description: 'Task last update timestamp',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}
