import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { ProfileService, UserAnalyticsService } from './services';
import {
  UsersController,
  ProfileController,
  AdminUsersController,
} from './controllers';
import { User } from './entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController, ProfileController, AdminUsersController],
  providers: [UsersService, ProfileService, UserAnalyticsService],
  exports: [UsersService, ProfileService, UserAnalyticsService],
})
export class UsersModule {}
