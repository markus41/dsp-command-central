import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DriversService } from '../drivers/drivers.service';
import { RoutesService } from '../routes/routes.service';
import { CreateRescueDto } from './dto/create-rescue.dto';

/**
 * Establish rescue assignment service to support automatic intervention for struggling routes.
 * Best for: Proximity-based matching, performance scoring, and package transfer coordination.
 */
@Injectable()
export class RescueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly driversService: DriversService,
    private readonly routesService: RoutesService,
  ) {}

  /**
   * Establish rescue assignment to support package transfer from struggling to rescue driver.
   * Best for: Automatic assignment based on proximity, performance tier, and availability.
   */
  async createRescue(dto: CreateRescueDto) {
    const struggleRoute = await this.routesService.findOne(dto.struggleRouteId);

    if (!struggleRoute) {
      throw new Error('Struggle route not found');
    }

    // Find best rescue driver in same area
    const rescueDriver = await this.findBestRescueDriver(
      struggleRoute.area,
      struggleRoute.currentLat || 0,
      struggleRoute.currentLng || 0,
    );

    if (!rescueDriver) {
      throw new Error('No available rescue drivers in ' + struggleRoute.area);
    }

    // Calculate estimated packages to transfer (remaining packages / 2)
    const remainingPackages =
      struggleRoute.totalPackages - struggleRoute.completedPackages;
    const estimatedPackages = Math.ceil(remainingPackages / 2);

    // Create rescue assignment
    const rescue = await this.prisma.rescueAssignment.create({
      data: {
        struggleRouteId: dto.struggleRouteId,
        struggleDriverId: struggleRoute.driverId,
        rescueDriverId: rescueDriver.id,
        estimatedPackages,
        reason: dto.reason || `${struggleRoute.behindSchedule} stops behind schedule`,
        transferLocationLat: struggleRoute.currentLat,
        transferLocationLng: struggleRoute.currentLng,
        estimatedArrivalTime: this.calculateETA(rescueDriver, struggleRoute),
      },
      include: {
        struggleRoute: {
          include: { driver: true },
        },
        struggleDriver: true,
        rescueDriver: true,
      },
    });

    // Update driver statistics
    await this.prisma.driver.update({
      where: { id: rescueDriver.id },
      data: {
        rescuesProvided: { increment: 1 },
      },
    });

    return rescue;
  }

  async findAll(filters?: {
    date?: string;
    area?: string;
    successful?: boolean;
  }) {
    const where: any = {};

    if (filters?.date) {
      where.assignedAt = {
        gte: new Date(filters.date),
        lt: new Date(new Date(filters.date).getTime() + 24 * 60 * 60 * 1000),
      };
    }

    if (filters?.area) {
      where.struggleRoute = {
        area: filters.area,
      };
    }

    if (filters?.successful !== undefined) {
      where.successful = filters.successful;
    }

    return this.prisma.rescueAssignment.findMany({
      where,
      include: {
        struggleRoute: {
          include: { driver: true },
        },
        struggleDriver: true,
        rescueDriver: true,
      },
      orderBy: { assignedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.rescueAssignment.findUnique({
      where: { id },
      include: {
        struggleRoute: {
          include: { driver: true },
        },
        struggleDriver: true,
        rescueDriver: true,
      },
    });
  }

  /**
   * Establish rescue completion to support final package count and success tracking.
   * Best for: Marking rescue complete with actual packages transferred.
   */
  async completeRescue(id: string, actualPackages: number, successful: boolean) {
    return this.prisma.rescueAssignment.update({
      where: { id },
      data: {
        completedAt: new Date(),
        successful,
        estimatedPackages: actualPackages, // Update with actual count
      },
    });
  }

  /**
   * Establish dashboard summary to support rescue operations monitoring.
   * Best for: Aggregating rescue statistics for daily reporting.
   */
  async getRescueSummary(date: Date) {
    const rescues = await this.prisma.rescueAssignment.findMany({
      where: {
        assignedAt: {
          gte: date,
          lt: new Date(date.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    const total = rescues.length;
    const completed = rescues.filter((r) => r.completedAt !== null).length;
    const successful = rescues.filter((r) => r.successful).length;
    const inProgress = total - completed;

    const totalPackagesTransferred = rescues
      .filter((r) => r.successful)
      .reduce((sum, r) => sum + r.estimatedPackages, 0);

    return {
      date,
      total,
      completed,
      successful,
      inProgress,
      successRate: total > 0 ? Math.round((successful / total) * 100) / 100 : 0,
      totalPackagesTransferred,
    };
  }

  /**
   * Establish best rescue driver selection algorithm.
   * Best for: Scoring drivers by proximity, performance tier, and availability.
   */
  private async findBestRescueDriver(
    area: string,
    targetLat: number,
    targetLng: number,
  ) {
    const availableDrivers = await this.driversService.findAvailableDrivers(
      area,
    );

    if (availableDrivers.length === 0) {
      return null;
    }

    // Score drivers based on performance and proximity
    // For demo: just return top performer
    // TODO: Add proximity calculation when routes have GPS coordinates
    return availableDrivers[0];
  }

  /**
   * Establish ETA calculation to support rescue coordination.
   * Best for: Estimating arrival time based on distance and traffic.
   */
  private calculateETA(rescueDriver: any, struggleRoute: any): Date {
    // Demo: assume 30 minutes for rescue to arrive
    // TODO: Production should use Google Maps Distance Matrix API
    const eta = new Date();
    eta.setMinutes(eta.getMinutes() + 30);
    return eta;
  }
}
