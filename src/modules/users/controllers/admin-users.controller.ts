import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from '../users.service';
import { UserAnalyticsService } from '../services/user-analytics.service';
import { AssignRoleDto, UpdateUserDto, UserResponseDto } from '../dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PaginationDto } from '../../../common/dto/pagination.dto';

@ApiTags('Admin - Users')
@Controller('admin/users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminUsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly userAnalyticsService: UserAnalyticsService,
  ) {}

  @Get('analytics')
  @ApiOperation({ summary: 'Get comprehensive user analytics' })
  @ApiResponse({
    status: 200,
    description: 'User analytics retrieved successfully.',
  })
  async getUserAnalytics() {
    const analytics = await this.userAnalyticsService.getUserAnalytics();
    return {
      status: true,
      message: 'User analytics retrieved successfully',
      data: analytics,
    };
  }

  @Get('analytics/activity')
  @ApiOperation({ summary: 'Get user activity statistics' })
  @ApiResponse({
    status: 200,
    description: 'User activity statistics retrieved successfully.',
  })
  async getUserActivityStats() {
    const stats = await this.userAnalyticsService.getUserActivityStats();
    return {
      status: true,
      message: 'User activity statistics retrieved successfully',
      data: stats,
    };
  }

  @Get('analytics/retention')
  @ApiOperation({ summary: 'Get user retention metrics' })
  @ApiResponse({
    status: 200,
    description: 'User retention metrics retrieved successfully.',
  })
  async getUserRetentionMetrics() {
    const metrics = await this.userAnalyticsService.getUserRetentionMetrics();
    return {
      status: true,
      message: 'User retention metrics retrieved successfully',
      data: metrics,
    };
  }

  @Get('analytics/demographics')
  @ApiOperation({ summary: 'Get demographic insights' })
  @ApiResponse({
    status: 200,
    description: 'Demographic insights retrieved successfully.',
  })
  async getDemographicInsights() {
    const insights = await this.userAnalyticsService.getDemographicInsights();
    return {
      status: true,
      message: 'Demographic insights retrieved successfully',
      data: insights,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully.',
  })
  async findAllUsers(
    @Query() paginationDto: PaginationDto,
    @Query('search') search?: string,
  ) {
    const result = await this.usersService.findAll(paginationDto, search);
    return {
      status: true,
      message: 'Users retrieved successfully',
      data: result,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully.',
    type: UserResponseDto,
  })
  async findUser(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return {
      status: true,
      message: 'User retrieved successfully',
      data: new UserResponseDto(user),
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user by ID (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully.',
    type: UserResponseDto,
  })
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.usersService.update(id, updateUserDto);
    return {
      status: true,
      message: 'User updated successfully',
      data: new UserResponseDto(user),
    };
  }

  @Post(':id/assign-role')
  @ApiOperation({ summary: 'Assign role to user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'Role assigned successfully.',
    type: UserResponseDto,
  })
  async assignRole(
    @Param('id') id: string,
    @Body() assignRoleDto: AssignRoleDto,
  ) {
    const user = await this.usersService.update(id, {
      role: assignRoleDto.role,
    });
    return {
      status: true,
      message: 'Role assigned successfully',
      data: new UserResponseDto(user),
    };
  }

  @Post(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle user active status (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User status toggled successfully.',
  })
  async toggleUserStatus(@Param('id') id: string) {
    const user = await this.usersService.toggleStatus(id);
    return {
      status: true,
      message: 'User status toggled successfully',
      data: new UserResponseDto(user),
    };
  }

  @Post(':id/verify-email')
  @ApiOperation({ summary: 'Manually verify user email (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'Email verified successfully.',
  })
  async verifyUserEmail(@Param('id') id: string) {
    await this.usersService.verifyEmail(id);
    return {
      status: true,
      message: 'Email verified successfully',
      data: null,
    };
  }

  @Post(':id/verify-phone')
  @ApiOperation({ summary: 'Manually verify user phone (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'Phone verified successfully.',
  })
  async verifyUserPhone(@Param('id') id: string) {
    await this.usersService.verifyPhone(id);
    return {
      status: true,
      message: 'Phone verified successfully',
      data: null,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully.',
  })
  async deleteUser(@Param('id') id: string) {
    await this.usersService.remove(id);
    return {
      status: true,
      message: 'User deleted successfully',
      data: null,
    };
  }

  @Get(':id/analytics')
  @ApiOperation({ summary: 'Get user-specific analytics (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User analytics retrieved successfully.',
  })
  async getSpecificUserAnalytics(@Param('id') id: string) {
    const analytics = await this.usersService.getUserAnalytics(id);
    return {
      status: true,
      message: 'User analytics retrieved successfully',
      data: analytics,
    };
  }
}
