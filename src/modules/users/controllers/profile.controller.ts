import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  Delete,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProfileService } from '../services/profile.service';
import { UpdateProfileDto, UserResponseDto } from '../dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully.',
    type: UserResponseDto,
  })
  async getProfile(@Request() req) {
    const profile = await this.profileService.getProfile(req.user.id);
    return {
      status: true,
      message: 'Profile retrieved successfully',
      data: profile,
    };
  }

  @Patch()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully.',
    type: UserResponseDto,
  })
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const profile = await this.profileService.updateProfile(
      req.user.id,
      updateProfileDto,
    );
    return {
      status: true,
      message: 'Profile updated successfully',
      data: profile,
    };
  }

  @Post('avatar')
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiResponse({
    status: 200,
    description: 'Avatar uploaded successfully.',
    type: UserResponseDto,
  })
  async uploadAvatar(@Request() req, @UploadedFile() file: any) {
    // In a real implementation, you would upload the file to a cloud service
    // For now, we'll simulate with a placeholder URL
    const avatarUrl = `https://api.example.com/uploads/avatars/${file.filename}`;

    const profile = await this.profileService.updateAvatar(
      req.user.id,
      avatarUrl,
    );

    return {
      status: true,
      message: 'Avatar uploaded successfully',
      data: profile,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({
    status: 200,
    description: 'User statistics retrieved successfully.',
  })
  async getUserStats(@Request() req) {
    const stats = await this.profileService.getUserStats(req.user.id);
    return {
      status: true,
      message: 'User statistics retrieved successfully',
      data: stats,
    };
  }

  @Delete()
  @ApiOperation({ summary: 'Delete user profile (deactivate account)' })
  @ApiResponse({
    status: 200,
    description: 'Profile deleted successfully.',
  })
  async deleteProfile(@Request() req) {
    await this.profileService.deleteProfile(req.user.id);
    return {
      status: true,
      message: 'Profile deleted successfully',
      data: null,
    };
  }
}
