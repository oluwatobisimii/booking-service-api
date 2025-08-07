import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { Otp } from './entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Otp])],
  providers: [OtpService],
})
export class OtpModule {}
