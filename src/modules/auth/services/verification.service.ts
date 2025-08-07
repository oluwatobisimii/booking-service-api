import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { VerifyEmailDto } from '../dto/verify-email.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { ResendOtpDto } from '../dto/resend-otp.dto';
import { UsersService } from '../../users/users.service';
import * as crypto from 'crypto';

@Injectable()
export class VerificationService {
  constructor(private readonly usersService: UsersService) {}

  private generateOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Helper method to standardize API responses.
   */
  private apiResponse<T>(data: T, message = 'Success', status = true) {
    return {
      status,
      message,
      data,
    };
  }

  async sendEmailVerification(verifyEmailDto: VerifyEmailDto) {
    const { email } = verifyEmailDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      return this.apiResponse({}, 'Email is already verified');
    }

    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await this.usersService.updateByEmail(email, { otp, otpExpiry });

    return this.apiResponse(
      { otp }, // Remove otp in production
      'OTP sent to your email',
    );
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { email, otp } = verifyOtpDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    if (!user.otp || !user.otpExpiry) {
      throw new BadRequestException('No OTP found. Please request a new one');
    }

    if (user.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (new Date() > user.otpExpiry) {
      throw new BadRequestException('OTP has expired');
    }

    await this.usersService.updateByEmail(email, {
      emailVerified: true,
      otp: null,
      otpExpiry: null,
    });

    return this.apiResponse({}, 'Email verified successfully');
  }

  async resendOtp(resendOtpDto: ResendOtpDto) {
    const { email } = resendOtpDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await this.usersService.updateByEmail(email, { otp, otpExpiry });

    return this.apiResponse(
      { otp }, // Remove otp in production
      'New OTP sent to your email',
    );
  }
}
