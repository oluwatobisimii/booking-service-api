import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { UsersService } from '../users/users.service';
import { JwtService } from './services/jwt.service';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private generateOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  private hashPassword(password: string): string {
    // Simplified hash function - replace with bcrypt in production
    return crypto.createHash('sha256').update(password).digest('hex');
  }

  private verifyPassword(password: string, hashedPassword: string): boolean {
    const hash = this.hashPassword(password);
    return hash === hashedPassword;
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

  async createUser(createUserDto: CreateUserDto) {
    const { email, password, firstName, lastName } = createUserDto;

    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = this.hashPassword(password);
    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    const userData = {
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email,
      password: hashedPassword,
      otp,
      otpExpiry,
      emailVerified: false,
    };

    const savedUser = await this.usersService.createWithFullData(userData);

    return this.apiResponse(
      { userId: savedUser.id },
      'User created successfully. Please verify your email.',
    );
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException('Please verify your email first');
    }

    const isPasswordValid = this.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.jwtService.generateAccessToken(
      user.id,
      user.email,
    );
    const refreshToken = this.jwtService.generateRefreshToken(user.id);

    await this.usersService.updateByEmail(email, { refreshToken });

    const userResponse = await this.usersService.sanitizeUser(user);

    return this.apiResponse(
      { accessToken, refreshToken, user: userResponse },
      'Login successful',
    );
  }

  async refresh(refreshDto: RefreshDto) {
    const { refreshToken } = refreshDto;

    const user = await this.usersService.findByRefreshToken(refreshToken);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const newAccessToken = this.jwtService.generateAccessToken(
      user.id,
      user.email,
    );
    const newRefreshToken = this.jwtService.generateRefreshToken(user.id);

    await this.usersService.updateByEmail(user.email, {
      refreshToken: newRefreshToken,
    });

    return this.apiResponse(
      { accessToken: newAccessToken, refreshToken: newRefreshToken },
      'Token refreshed successfully',
    );
  }
}
