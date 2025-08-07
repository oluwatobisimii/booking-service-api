import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User } from '../entity/user.entity';

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  verifiedUsers: number;
  newUsersThisMonth: number;
  usersByRole: Record<string, number>;
  userGrowthChart: Array<{ month: string; count: number }>;
}

export interface UserActivityStats {
  totalLogins: number;
  activeUsersLast30Days: number;
  averageSessionTime: number;
  topReferrers: Array<{ userId: string; name: string; referralCount: number }>;
}

@Injectable()
export class UserAnalyticsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Get comprehensive user analytics
   */
  async getUserAnalytics(): Promise<UserAnalytics> {
    const totalUsers = await this.userRepository.count();

    const activeUsers = await this.userRepository.count({
      where: { isActive: true },
    });

    const verifiedUsers = await this.userRepository.count({
      where: { emailVerified: true },
    });

    // Get new users this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newUsersThisMonth = await this.userRepository.count({
      where: {
        createdAt: Between(startOfMonth, new Date()),
      },
    });

    // Get users by role
    const usersByRoleQuery = await this.userRepository
      .createQueryBuilder('user')
      .select('user.role', 'role')
      .addSelect('COUNT(*)', 'count')
      .groupBy('user.role')
      .getRawMany();

    const usersByRole = usersByRoleQuery.reduce((acc, item) => {
      acc[item.role] = parseInt(item.count);
      return acc;
    }, {});

    // Get user growth chart for last 12 months
    const userGrowthChart = await this.getUserGrowthChart();

    return {
      totalUsers,
      activeUsers,
      verifiedUsers,
      newUsersThisMonth,
      usersByRole,
      userGrowthChart,
    };
  }

  /**
   * Get user activity statistics
   */
  async getUserActivityStats(): Promise<UserActivityStats> {
    // Get users who logged in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeUsersLast30Days = await this.userRepository.count({
      where: {
        lastLogin: Between(thirtyDaysAgo, new Date()),
      },
    });

    // Get top referrers
    const topReferrersQuery = await this.userRepository
      .createQueryBuilder('user')
      .select('referredBy.id', 'userId')
      .addSelect('referredBy.firstName', 'firstName')
      .addSelect('referredBy.lastName', 'lastName')
      .addSelect('COUNT(*)', 'referralCount')
      .leftJoin('user.referredBy', 'referredBy')
      .where('referredBy.id IS NOT NULL')
      .groupBy('referredBy.id')
      .addGroupBy('referredBy.firstName')
      .addGroupBy('referredBy.lastName')
      .orderBy('COUNT(*)', 'DESC')
      .limit(10)
      .getRawMany();

    const topReferrers = topReferrersQuery.map((item) => ({
      userId: item.userId,
      name: `${item.firstName} ${item.lastName}`,
      referralCount: parseInt(item.referralCount),
    }));

    return {
      totalLogins: 0, // This would need to be tracked separately
      activeUsersLast30Days,
      averageSessionTime: 0, // This would need to be tracked separately
      topReferrers,
    };
  }

  /**
   * Get user growth chart for last 12 months
   */
  private async getUserGrowthChart(): Promise<
    Array<{ month: string; count: number }>
  > {
    const months = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

      const count = await this.userRepository.count({
        where: {
          createdAt: Between(date, endDate),
        },
      });

      months.push({
        month: date.toLocaleString('default', {
          month: 'short',
          year: 'numeric',
        }),
        count,
      });
    }

    return months;
  }

  /**
   * Get user retention metrics
   */
  async getUserRetentionMetrics() {
    const now = new Date();
    const oneMonthAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      now.getDate(),
    );
    const threeMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 3,
      now.getDate(),
    );
    const sixMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 6,
      now.getDate(),
    );

    const totalUsers = await this.userRepository.count();

    const activeLastMonth = await this.userRepository.count({
      where: {
        lastLogin: Between(oneMonthAgo, now),
      },
    });

    const activeLastThreeMonths = await this.userRepository.count({
      where: {
        lastLogin: Between(threeMonthsAgo, now),
      },
    });

    const activeLastSixMonths = await this.userRepository.count({
      where: {
        lastLogin: Between(sixMonthsAgo, now),
      },
    });

    return {
      totalUsers,
      retention30Days:
        totalUsers > 0 ? (activeLastMonth / totalUsers) * 100 : 0,
      retention90Days:
        totalUsers > 0 ? (activeLastThreeMonths / totalUsers) * 100 : 0,
      retention180Days:
        totalUsers > 0 ? (activeLastSixMonths / totalUsers) * 100 : 0,
    };
  }

  /**
   * Get demographic insights
   */
  async getDemographicInsights() {
    // Age distribution (requires dateOfBirth to be properly set)
    const usersWithAge = await this.userRepository
      .createQueryBuilder('user')
      .select('user.dateOfBirth')
      .where('user.dateOfBirth IS NOT NULL')
      .getMany();

    const ageGroups = {
      '18-25': 0,
      '26-35': 0,
      '36-45': 0,
      '46-55': 0,
      '55+': 0,
    };

    const currentYear = new Date().getFullYear();

    usersWithAge.forEach((user) => {
      if (user.dateOfBirth) {
        const age = currentYear - new Date(user.dateOfBirth).getFullYear();
        if (age >= 18 && age <= 25) ageGroups['18-25']++;
        else if (age >= 26 && age <= 35) ageGroups['26-35']++;
        else if (age >= 36 && age <= 45) ageGroups['36-45']++;
        else if (age >= 46 && age <= 55) ageGroups['46-55']++;
        else if (age > 55) ageGroups['55+']++;
      }
    });

    // Verification status
    const verificationStats = {
      emailVerified: await this.userRepository.count({
        where: { emailVerified: true },
      }),
      phoneVerified: await this.userRepository.count({
        where: { phoneVerified: true },
      }),
      bothVerified: await this.userRepository.count({
        where: { emailVerified: true, phoneVerified: true },
      }),
    };

    return {
      ageGroups,
      verificationStats,
    };
  }
}
