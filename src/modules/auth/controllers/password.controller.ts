import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PasswordService } from '../services/password.service';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { IsPublic } from '../../../common/decorators/public.decorator';

@ApiTags('Password Management')
@Controller('auth/password')
export class PasswordController {
  constructor(private readonly passwordService: PasswordService) {}

  @IsPublic()
  @Post('forgot/:email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset OTP' })
  @ApiResponse({
    status: 200,
    description: 'Password reset OTP sent to email',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        otp: { type: 'string', description: 'OTP (development only)' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Please verify your email first',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async requestPasswordReset(@Param('email') email: string) {
    return await this.passwordService.requestPasswordReset(email);
  }

  @IsPublic()
  @Post('reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with OTP' })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Password reset successfully' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid OTP, expired OTP, or no OTP found',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.passwordService.resetPassword(resetPasswordDto);
  }
}
