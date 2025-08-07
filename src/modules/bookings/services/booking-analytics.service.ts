import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Booking } from '../entities/booking.entity';
import { BookingStatus, PaymentStatus } from '../../../common/enums';

export interface BookingAnalytics {
  totalBookings: number;
  totalRevenue: number;
  averageBookingValue: number;
  occupancyRate: number;
  cancelationRate: number;
  averageStayLength: number;
  topApartments: Array<{
    apartmentId: string;
    apartmentName: string;
    bookingCount: number;
    revenue: number;
  }>;
  monthlyStats: Array<{
    month: string;
    bookings: number;
    revenue: number;
    occupancy: number;
  }>;
  statusBreakdown: Record<BookingStatus, number>;
  paymentStatusBreakdown: Record<PaymentStatus, number>;
}

export interface RevenueAnalytics {
  totalRevenue: number;
  totalBookings: number;
  averageBookingValue: number;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    bookingCount: number;
  }>;
  revenueByApartment: Array<{
    apartmentId: string;
    revenue: number;
    bookingCount: number;
  }>;
}

@Injectable()
export class BookingAnalyticsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async getBookingAnalytics(
    startDate?: Date,
    endDate?: Date,
  ): Promise<BookingAnalytics> {
    const whereClause: any = {};

    if (startDate && endDate) {
      whereClause.createdAt = Between(startDate, endDate);
    }

    // Get all bookings for the period
    const bookings = await this.bookingRepository.find({
      where: whereClause,
      relations: ['apartment'],
    });

    // Calculate basic metrics
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce(
      (sum, booking) => sum + Number(booking.totalAmount),
      0,
    );
    const averageBookingValue =
      totalBookings > 0 ? totalRevenue / totalBookings : 0;

    // Calculate cancellation rate
    const cancelledBookings = bookings.filter(
      (booking) => booking.status === BookingStatus.CANCELLED,
    ).length;
    const cancelationRate =
      totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0;

    // Calculate average stay length
    const totalNights = bookings.reduce(
      (sum, booking) => sum + booking.nights,
      0,
    );
    const averageStayLength =
      totalBookings > 0 ? totalNights / totalBookings : 0;

    // Status breakdown
    const statusBreakdown = this.calculateStatusBreakdown(bookings);
    const paymentStatusBreakdown =
      this.calculatePaymentStatusBreakdown(bookings);

    // Top apartments
    const topApartments = this.calculateTopApartments(bookings);

    // Monthly stats
    const monthlyStats = this.calculateMonthlyStats(bookings);

    // Calculate occupancy rate (simplified - would need apartment availability data)
    const occupancyRate = this.calculateOccupancyRate(bookings);

    return {
      totalBookings,
      totalRevenue,
      averageBookingValue,
      occupancyRate,
      cancelationRate,
      averageStayLength,
      topApartments,
      monthlyStats,
      statusBreakdown,
      paymentStatusBreakdown,
    };
  }

  async getRevenueAnalytics(
    startDate?: Date,
    endDate?: Date,
  ): Promise<RevenueAnalytics> {
    const whereClause: any = {
      status: BookingStatus.COMPLETED,
      paymentStatus: PaymentStatus.PAID,
    };

    if (startDate && endDate) {
      whereClause.createdAt = Between(startDate, endDate);
    }

    const paidBookings = await this.bookingRepository.find({
      where: whereClause,
      relations: ['apartment'],
    });

    const totalRevenue = paidBookings.reduce(
      (sum, booking) => sum + Number(booking.totalAmount),
      0,
    );
    const totalBookings = paidBookings.length;
    const averageBookingValue =
      totalBookings > 0 ? totalRevenue / totalBookings : 0;

    // Revenue by month
    const revenueByMonth = this.calculateRevenueByMonth(paidBookings);

    // Revenue by apartment
    const revenueByApartment = this.calculateRevenueByApartment(paidBookings);

    return {
      totalRevenue,
      totalBookings,
      averageBookingValue,
      revenueByMonth,
      revenueByApartment,
    };
  }

  async getOccupancyReport(apartmentId?: string, year?: number) {
    const whereClause: any = {
      status: BookingStatus.COMPLETED,
    };

    if (apartmentId) {
      whereClause.apartment = { id: apartmentId };
    }

    if (year) {
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = new Date(year, 11, 31);
      whereClause.checkInDate = Between(startOfYear, endOfYear);
    }

    const bookings = await this.bookingRepository.find({
      where: whereClause,
      relations: ['apartment'],
    });

    return this.calculateMonthlyOccupancy(
      bookings,
      year || new Date().getFullYear(),
    );
  }

  async getBookingTrends(days: number = 30) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const bookings = await this.bookingRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
    });

    return this.calculateDailyTrends(bookings, startDate, endDate);
  }

  private calculateStatusBreakdown(
    bookings: Booking[],
  ): Record<BookingStatus, number> {
    const breakdown = {
      [BookingStatus.PENDING]: 0,
      [BookingStatus.CONFIRMED]: 0,
      [BookingStatus.COMPLETED]: 0,
      [BookingStatus.CANCELLED]: 0,
      [BookingStatus.NO_SHOW]: 0,
    };

    bookings.forEach((booking) => {
      breakdown[booking.status]++;
    });

    return breakdown;
  }

  private calculatePaymentStatusBreakdown(
    bookings: Booking[],
  ): Record<PaymentStatus, number> {
    const breakdown = {
      [PaymentStatus.PENDING]: 0,
      [PaymentStatus.PAID]: 0,
      [PaymentStatus.PARTIAL]: 0,
      [PaymentStatus.REFUNDED]: 0,
    };

    bookings.forEach((booking) => {
      breakdown[booking.paymentStatus]++;
    });

    return breakdown;
  }

  private calculateTopApartments(bookings: Booking[]) {
    const apartmentStats = new Map();

    bookings.forEach((booking) => {
      const apartmentId = booking.apartment?.id;
      if (!apartmentId) return;

      if (!apartmentStats.has(apartmentId)) {
        apartmentStats.set(apartmentId, {
          apartmentId,
          apartmentName: booking.apartment?.name || 'Unknown',
          bookingCount: 0,
          revenue: 0,
        });
      }

      const stats = apartmentStats.get(apartmentId);
      stats.bookingCount++;
      stats.revenue += Number(booking.totalAmount);
    });

    return Array.from(apartmentStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }

  private calculateMonthlyStats(bookings: Booking[]) {
    const monthlyData = new Map();

    bookings.forEach((booking) => {
      const month = booking.createdAt.toISOString().substring(0, 7); // YYYY-MM

      if (!monthlyData.has(month)) {
        monthlyData.set(month, {
          month,
          bookings: 0,
          revenue: 0,
          occupancy: 0,
        });
      }

      const data = monthlyData.get(month);
      data.bookings++;
      data.revenue += Number(booking.totalAmount);
    });

    return Array.from(monthlyData.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    );
  }

  private calculateOccupancyRate(bookings: Booking[]): number {
    // Simplified calculation - would need actual apartment capacity data
    // This is a basic example
    const completedBookings = bookings.filter(
      (booking) => booking.status === BookingStatus.COMPLETED,
    );

    if (completedBookings.length === 0) return 0;

    // Assume 100 total possible nights as baseline (this would be calculated differently in reality)
    const totalNights = completedBookings.reduce(
      (sum, booking) => sum + booking.nights,
      0,
    );
    const maxPossibleNights = 100; // This would be calculated based on available apartments and time period

    return Math.min((totalNights / maxPossibleNights) * 100, 100);
  }

  private calculateRevenueByMonth(bookings: Booking[]) {
    const monthlyRevenue = new Map();

    bookings.forEach((booking) => {
      const month = booking.createdAt.toISOString().substring(0, 7);

      if (!monthlyRevenue.has(month)) {
        monthlyRevenue.set(month, {
          month,
          revenue: 0,
          bookingCount: 0,
        });
      }

      const data = monthlyRevenue.get(month);
      data.revenue += Number(booking.totalAmount);
      data.bookingCount++;
    });

    return Array.from(monthlyRevenue.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    );
  }

  private calculateRevenueByApartment(bookings: Booking[]) {
    const apartmentRevenue = new Map();

    bookings.forEach((booking) => {
      const apartmentId = booking.apartment?.id;
      if (!apartmentId) return;

      if (!apartmentRevenue.has(apartmentId)) {
        apartmentRevenue.set(apartmentId, {
          apartmentId,
          revenue: 0,
          bookingCount: 0,
        });
      }

      const data = apartmentRevenue.get(apartmentId);
      data.revenue += Number(booking.totalAmount);
      data.bookingCount++;
    });

    return Array.from(apartmentRevenue.values()).sort(
      (a, b) => b.revenue - a.revenue,
    );
  }

  private calculateMonthlyOccupancy(bookings: Booking[], year: number) {
    const monthlyOccupancy = [];

    for (let month = 0; month < 12; month++) {
      const monthBookings = bookings.filter((booking) => {
        const bookingMonth = new Date(booking.checkInDate).getMonth();
        const bookingYear = new Date(booking.checkInDate).getFullYear();
        return bookingMonth === month && bookingYear === year;
      });

      const totalNights = monthBookings.reduce(
        (sum, booking) => sum + booking.nights,
        0,
      );
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      // Simplified occupancy calculation
      const occupancyRate = (totalNights / daysInMonth) * 100;

      monthlyOccupancy.push({
        month: new Date(year, month).toLocaleDateString('en', {
          month: 'long',
        }),
        occupancyRate: Math.min(occupancyRate, 100),
        totalNights,
        bookingCount: monthBookings.length,
      });
    }

    return monthlyOccupancy;
  }

  private calculateDailyTrends(
    bookings: Booking[],
    startDate: Date,
    endDate: Date,
  ) {
    const dailyData = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayBookings = bookings.filter((booking) => {
        const bookingDate = booking.createdAt.toISOString().split('T')[0];
        return bookingDate === dateStr;
      });

      dailyData.push({
        date: dateStr,
        bookingCount: dayBookings.length,
        revenue: dayBookings.reduce(
          (sum, booking) => sum + Number(booking.totalAmount),
          0,
        ),
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dailyData;
  }
}
