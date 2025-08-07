import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { VerifyEmailDto } from '../dto/verify-email.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { ResendOtpDto } from '../dto/resend-otp.dto';
import { IsPublic } from '../../../common/decorators/public.decorator';
import { VerificationService } from '../services/verification.service';

@ApiTags('Email Verification')
@Controller('auth/verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @IsPublic()
  @Post('email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request email verification OTP' })
  @ApiResponse({
    status: 200,
    description: 'OTP sent to email or email already verified',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        otp: { type: 'string', description: 'OTP (development only)' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return await this.verificationService.sendEmailVerification(verifyEmailDto);
  }

  @IsPublic()
  @Post('otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP for email verification' })
  @ApiResponse({
    status: 200,
    description: 'Email verified successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid OTP, expired OTP, or email already verified',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return await this.verificationService.verifyOtp(verifyOtpDto);
  }

  @IsPublic()
  @Post('resend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend OTP for email verification' })
  @ApiResponse({
    status: 200,
    description: 'New OTP sent to email',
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
    description: 'Email is already verified',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async resendOtp(@Body() resendOtpDto: ResendOtpDto) {
    return await this.verificationService.resendOtp(resendOtpDto);
  }
}
