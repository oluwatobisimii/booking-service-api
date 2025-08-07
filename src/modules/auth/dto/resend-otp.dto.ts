import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendOtpDto {
  @ApiProperty({
    description: 'Email address to resend OTP to',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  email: string;
}
