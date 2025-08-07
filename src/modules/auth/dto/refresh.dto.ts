import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshDto {
  @ApiProperty({
    description: 'Refresh token to generate new access token',
    example: 'refresh_token_12345_1642678901234',
  })
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}
