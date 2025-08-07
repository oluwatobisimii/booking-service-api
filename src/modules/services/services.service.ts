import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GuestService } from './entities';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(GuestService)
    private guestServiceRepository: Repository<GuestService>,
  ) {}

  async create(createServiceDto: any): Promise<GuestService> {
    const service = this.guestServiceRepository.create(createServiceDto);
    const savedService = await this.guestServiceRepository.save(service);
    return Array.isArray(savedService) ? savedService[0] : savedService;
  }

  async findAll(): Promise<GuestService[]> {
    return await this.guestServiceRepository.find({
      where: { isActive: true },
    });
  }

  async findOne(id: string): Promise<GuestService> {
    return await this.guestServiceRepository.findOne({
      where: { id },
    });
  }

  async update(id: string, updateServiceDto: any): Promise<GuestService> {
    await this.guestServiceRepository.update(id, updateServiceDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.guestServiceRepository.softDelete(id);
  }

  async findByCategory(category: string): Promise<GuestService[]> {
    return await this.guestServiceRepository.find({
      where: { category: category as any, isActive: true },
    });
  }
}
