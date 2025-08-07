import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { UsersService } from '../../users/users.service';
import * as crypto from 'crypto';

@Injectable()
export class PasswordService {
  constructor(private readonly usersService: UsersService) {}

  private generateOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  private hashPassword(password: string): string {
    // Simplified hash function - replace with bcrypt in production
    return crypto.createHash('sha256').update(password).digest('hex');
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

  async requestPasswordReset(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.emailVerified) {
      throw new BadRequestException('Please verify your email first');
    }

    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await this.usersService.updateByEmail(email, { otp, otpExpiry });

    return this.apiResponse(
      { otp }, // Remove otp in production
      'Password reset OTP sent to your email',
    );
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, otp, newPassword } = resetPasswordDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.otp || !user.otpExpiry) {
      throw new BadRequestException(
        'No OTP found. Please request password reset first',
      );
    }

    if (user.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (new Date() > user.otpExpiry) {
      throw new BadRequestException('OTP has expired');
    }

    const hashedPassword = this.hashPassword(newPassword);

    await this.usersService.updateByEmail(email, {
      password: hashedPassword,
      otp: null,
      otpExpiry: null,
      refreshToken: null,
    });

    return this.apiResponse({}, 'Password reset successfully');
  }
}
