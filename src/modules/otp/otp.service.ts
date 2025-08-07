import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Otp } from './entity';
import { User } from '../users/entity';

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(Otp)
    private readonly otpRepository: Repository<Otp>,
  ) {}

  async createOtp(email: string, code: number, user: User): Promise<Otp> {
    const otp = this.otpRepository.create({ email, code, user });
    return this.otpRepository.save(otp);
  }

  async findOtpByEmail(email: string): Promise<Otp | null> {
    return this.otpRepository.findOne({
      where: { email },
      relations: ['user'],
    });
  }

  async findOtpByCode(code: number): Promise<Otp | null> {
    return this.otpRepository.findOne({ where: { code }, relations: ['user'] });
  }

  async findOtpByUser(user: User): Promise<Otp | null> {
    return this.otpRepository.findOne({
      where: { user: { id: user.id } },
      relations: ['user'],
    });
  }

  async verifyOtp(email: string, code: number): Promise<boolean> {
    const otp = await this.otpRepository.findOne({ where: { email, code } });
    return !!otp;
  }

  async deleteOtp(id: string): Promise<void> {
    await this.otpRepository.delete(id);
  }

  async updateOtp(id: string, code: number): Promise<Otp | null> {
    const otp = await this.otpRepository.findOne({ where: { id } });
    if (!otp) return null;
    otp.code = code;
    return this.otpRepository.save(otp);
  }
}
