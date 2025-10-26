import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';

/**
 * Establish driver management service to support roster operations and performance analytics.
 * Best for: Driver lifecycle management with performance tier tracking and specialization filtering.
 */
@Injectable()
export class DriversService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDriverDto) {
    return this.prisma.driver.create({
      data: {
        ...dto,
        hireDate: new Date(dto.hireDate),
        tenureMonths: this.calculateTenureMonths(new Date(dto.hireDate)),
      },
    });
  }

  async findAll(filters?: {
    status?: string;
    performanceTier?: string;
    area?: string;
  }) {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.performanceTier) {
      where.performanceTier = filters.performanceTier;
    }

    if (filters?.area) {
      where.specializations = {
        has: filters.area,
      };
    }

    return this.prisma.driver.findMany({
      where,
      include: {
        routes: {
          where: { date: new Date() },
          take: 1,
        },
        _count: {
          select: {
            rescuesGiven: true,
            rescuesReceived: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.driver.findUnique({
      where: { id },
      include: {
        routes: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        vtoOffers: {
          orderBy: { offeredAt: 'desc' },
          take: 5,
        },
        rescuesGiven: {
          orderBy: { assignedAt: 'desc' },
          take: 5,
          include: {
            struggleDriver: true,
            struggleRoute: true,
          },
        },
        rescuesReceived: {
          orderBy: { assignedAt: 'desc' },
          take: 5,
          include: {
            rescueDriver: true,
            struggleRoute: true,
          },
        },
      },
    });
  }

  async update(id: string, dto: UpdateDriverDto) {
    return this.prisma.driver.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.driver.delete({
      where: { id },
    });
  }

  /**
   * Establish available driver query to support rescue assignment and VTO replacement.
   * Best for: Finding drivers by proximity, performance tier, and specialization.
   */
  async findAvailableDrivers(area: string, performanceTier?: string) {
    const where: any = {
      status: 'AVAILABLE',
      specializations: {
        has: area,
      },
    };

    if (performanceTier) {
      where.performanceTier = performanceTier;
    }

    return this.prisma.driver.findMany({
      where,
      orderBy: [
        { avgStopsPerHour: 'desc' },
        { routeCompletionRate: 'desc' },
      ],
    });
  }

  /**
   * Establish performance statistics calculation to support dashboard analytics.
   * Best for: Aggregating driver metrics for reporting and trend analysis.
   */
  async getPerformanceStats() {
    const drivers = await this.prisma.driver.findMany({
      where: { status: { not: 'INACTIVE' } },
    });

    const totalDrivers = drivers.length;
    const topPerformers = drivers.filter((d) => d.performanceTier === 'TOP').length;
    const struggling = drivers.filter((d) => d.performanceTier === 'STRUGGLING').length;

    const avgStopsPerHour =
      drivers.reduce((sum, d) => sum + d.avgStopsPerHour, 0) / totalDrivers;
    const avgCompletionRate =
      drivers.reduce((sum, d) => sum + d.routeCompletionRate, 0) / totalDrivers;
    const avgSatisfaction =
      drivers.reduce((sum, d) => sum + d.customerSatisfaction, 0) / totalDrivers;

    return {
      totalDrivers,
      topPerformers,
      struggling,
      avgStopsPerHour: Math.round(avgStopsPerHour * 10) / 10,
      avgCompletionRate: Math.round(avgCompletionRate * 100) / 100,
      avgSatisfaction: Math.round(avgSatisfaction * 10) / 10,
      byTier: {
        TOP: topPerformers,
        AVERAGE: totalDrivers - topPerformers - struggling,
        STRUGGLING: struggling,
      },
    };
  }

  private calculateTenureMonths(hireDate: Date): number {
    const now = new Date();
    const hire = new Date(hireDate);
    const months =
      (now.getFullYear() - hire.getFullYear()) * 12 +
      (now.getMonth() - hire.getMonth());
    return months;
  }
}
