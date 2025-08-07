import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailDto {
  @ApiProperty({
    description: 'Email address to verify',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  email: string;
}
