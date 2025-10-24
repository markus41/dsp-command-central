import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';

/**
 * Establish route management service to support daily operations and real-time status updates.
 * Best for: Route lifecycle management with automatic color-coding based on stops behind schedule.
 */
@Injectable()
export class RoutesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRouteDto) {
    return this.prisma.route.create({
      data: {
        ...dto,
        statusColor: 'GREEN',
        behindSchedule: 0,
        completedStops: 0,
        completedPackages: 0,
      },
      include: {
        driver: true,
      },
    });
  }

  async findAll(filters?: {
    date?: string;
    status?: string;
    area?: string;
    color?: string;
  }) {
    const where: any = {};

    if (filters?.date) {
      where.date = new Date(filters.date);
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.area) {
      where.area = filters.area;
    }

    if (filters?.color) {
      where.statusColor = filters.color;
    }

    return this.prisma.route.findMany({
      where,
      include: {
        driver: {
          select: {
            id: true,
            employeeId: true,
            name: true,
            performanceTier: true,
          },
        },
        rescueAssignments: {
          include: {
            rescueDriver: {
              select: {
                id: true,
                employeeId: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { statusColor: 'desc' }, // RED first
        { behindSchedule: 'desc' },
      ],
    });
  }

  async findOne(id: string) {
    return this.prisma.route.findUnique({
      where: { id },
      include: {
        driver: true,
        rescueAssignments: {
          include: {
            rescueDriver: true,
          },
        },
      },
    });
  }

  async update(id: string, dto: UpdateRouteDto) {
    const updateData: any = { ...dto };

    // Automatically update color based on behind schedule
    if (dto.behindSchedule !== undefined) {
      updateData.statusColor = this.calculateStatusColor(dto.behindSchedule);
    }

    return this.prisma.route.update({
      where: { id },
      data: {
        ...updateData,
        lastUpdated: new Date(),
      },
      include: {
        driver: true,
      },
    });
  }

  /**
   * Establish location update to support real-time driver tracking.
   * Best for: Mobile app GPS updates with automatic timestamp refresh.
   */
  async updateLocation(id: string, lat: number, lng: number) {
    return this.prisma.route.update({
      where: { id },
      data: {
        currentLat: lat,
        currentLng: lng,
        lastUpdated: new Date(),
      },
    });
  }

  /**
   * Establish progress update to support stop completion tracking.
   * Best for: Automatic color-coding and rescue trigger detection (6+ stops behind).
   */
  async updateProgress(id: string, completedStops: number, completedPackages: number) {
    const route = await this.prisma.route.findUnique({ where: { id } });

    if (!route) {
      throw new Error('Route not found');
    }

    const totalStops = route.totalStops;
    const expectedStops = this.calculateExpectedStops(route);
    const behindSchedule = Math.max(0, expectedStops - completedStops);
    const statusColor = this.calculateStatusColor(behindSchedule);

    return this.prisma.route.update({
      where: { id },
      data: {
        completedStops,
        completedPackages,
        behindSchedule,
        statusColor,
        lastUpdated: new Date(),
      },
    });
  }

  /**
   * Establish rescue trigger detection to support automatic rescue assignment.
   * Best for: Identifying routes requiring immediate intervention (6+ stops behind, RED status).
   */
  async getNeedingRescue(area?: string) {
    const where: any = {
      status: 'IN_PROGRESS',
      OR: [
        { behindSchedule: { gte: 6 } },
        { statusColor: 'RED' },
      ],
    };

    if (area) {
      where.area = area;
    }

    return this.prisma.route.findMany({
      where,
      include: {
        driver: true,
        rescueAssignments: true,
      },
      orderBy: { behindSchedule: 'desc' },
    });
  }

  /**
   * Establish dashboard summary to support real-time operations monitoring.
   * Best for: Aggregating route counts by status color and calculating completion rates.
   */
  async getDashboardSummary(date: Date) {
    const routes = await this.prisma.route.findMany({
      where: { date },
      include: { driver: true },
    });

    const total = routes.length;
    const byColor = {
      GREEN: routes.filter((r) => r.statusColor === 'GREEN').length,
      YELLOW: routes.filter((r) => r.statusColor === 'YELLOW').length,
      RED: routes.filter((r) => r.statusColor === 'RED').length,
    };
    const byStatus = {
      NOT_STARTED: routes.filter((r) => r.status === 'NOT_STARTED').length,
      LOADING: routes.filter((r) => r.status === 'LOADING').length,
      IN_PROGRESS: routes.filter((r) => r.status === 'IN_PROGRESS').length,
      COMPLETED: routes.filter((r) => r.status === 'COMPLETED').length,
      CANCELLED: routes.filter((r) => r.status === 'CANCELLED').length,
    };

    const totalStops = routes.reduce((sum, r) => sum + r.totalStops, 0);
    const completedStops = routes.reduce((sum, r) => sum + r.completedStops, 0);
    const completionRate = totalStops > 0 ? completedStops / totalStops : 0;

    return {
      date,
      total,
      byColor,
      byStatus,
      completionRate: Math.round(completionRate * 100) / 100,
      needingRescue: byColor.RED,
    };
  }

  /**
   * Establish expected stops calculation based on time elapsed.
   * Best for: Benchmark calculation assuming 18 stops/hour average pace.
   */
  private calculateExpectedStops(route: any): number {
    if (!route.startTime || route.status !== 'IN_PROGRESS') {
      return 0;
    }

    const now = new Date();
    const start = new Date(route.startTime);
    const hoursElapsed = (now.getTime() - start.getTime()) / (1000 * 60 * 60);
    const expectedStops = Math.floor(hoursElapsed * 18); // 18 stops/hour benchmark

    return Math.min(expectedStops, route.totalStops);
  }

  /**
   * Establish color-coding logic to support visual status identification.
   * Best for: Automatic RED/YELLOW/GREEN assignment based on stops behind threshold.
   */
  private calculateStatusColor(behindSchedule: number): 'GREEN' | 'YELLOW' | 'RED' {
    if (behindSchedule >= 6) return 'RED';
    if (behindSchedule >= 3) return 'YELLOW';
    return 'GREEN';
  }
}
