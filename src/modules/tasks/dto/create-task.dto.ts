import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({
    example: 'Buy groceries',
    description: 'Title of the task',
    maxLength: 255,
  })
  title: string;

  @ApiProperty({
    example: 'Milk, eggs, bread',
    description: 'Detailed description of the task',
    required: false,
  })
  description?: string;
}
