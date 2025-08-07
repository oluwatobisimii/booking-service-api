import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PasswordController } from './controllers/password.controller';
import { VerificationController } from './controllers/verification.controller';
import { JwtService } from './services/jwt.service';
import { PasswordService } from './services/password.service';
import { VerificationService } from './services/verification.service';
import { SocialAuthService } from './services/social-auth.service';
import { RolesGuard } from './guards/roles.guard';
import { EmailVerifiedGuard } from './guards/email-verified.guard';
import { RateLimitGuard } from './guards/rate-limit.guard';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../common/guards/jwt.strategy';

@Module({
  imports: [
    UsersModule,
    ConfigModule, // Make ConfigService available
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.secret'),
        signOptions: {
          expiresIn:
            configService.get<string>('jwt.accessTokenExpiresIn') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    AuthService,
    JwtService,
    PasswordService,
    VerificationService,
    SocialAuthService,
    RolesGuard,
    EmailVerifiedGuard,
    RateLimitGuard,
    JwtStrategy,
  ],
  controllers: [AuthController, PasswordController, VerificationController],
  exports: [
    AuthService,
    JwtService,
    PasswordService,
    VerificationService,
    SocialAuthService,
    RolesGuard,
    EmailVerifiedGuard,
    RateLimitGuard,
  ],
})
export class AuthModule {}
