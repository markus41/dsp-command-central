import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DriversService } from '../drivers/drivers.service';
import { RoutesService } from '../routes/routes.service';
import { CreateVTOOfferDto } from './dto/create-vto-offer.dto';

/**
 * Establish VTO workflow service to support offer lifecycle management and replacement assignment.
 * Best for: Automating VTO acceptance with driver reassignment and ADP time-off logging.
 */
@Injectable()
export class VTOService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly driversService: DriversService,
    private readonly routesService: RoutesService,
  ) {}

  /**
   * Establish VTO offer creation to support voluntary time-off requests.
   * Best for: 24-hour expiration window with automated status tracking.
   */
  async createOffer(dto: CreateVTOOfferDto) {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    return this.prisma.vTOOffer.create({
      data: {
        ...dto,
        expiresAt,
        status: 'PENDING',
      },
      include: {
        driver: {
          select: {
            id: true,
            employeeId: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(filters?: { driverId?: string; status?: string }) {
    const where: any = {};

    if (filters?.driverId) {
      where.driverId = filters.driverId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    return this.prisma.vTOOffer.findMany({
      where,
      include: {
        driver: {
          select: {
            id: true,
            employeeId: true,
            name: true,
          },
        },
      },
      orderBy: { offeredAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.vTOOffer.findUnique({
      where: { id },
      include: {
        driver: true,
      },
    });
  }

  /**
   * Establish VTO acceptance workflow to support offer-to-replacement automation.
   * Best for: Finding replacement driver, reassigning route, and logging to ADP.
   */
  async acceptOffer(offerId: string) {
    const offer = await this.prisma.vTOOffer.findUnique({
      where: { id: offerId },
      include: {
        driver: true,
      },
    });

    if (!offer) {
      throw new Error('VTO offer not found');
    }

    if (offer.status !== 'PENDING') {
      throw new Error(`VTO offer already ${offer.status.toLowerCase()}`);
    }

    if (offer.expiresAt < new Date()) {
      await this.prisma.vTOOffer.update({
        where: { id: offerId },
        data: { status: 'EXPIRED' },
      });
      throw new Error('VTO offer has expired');
    }

    // Get route details to find replacement in same area
    const route = await this.prisma.route.findUnique({
      where: { id: offer.routeId },
    });

    if (!route) {
      throw new Error('Route not found');
    }

    // Find available replacement driver in same area
    const availableDrivers = await this.driversService.findAvailableDrivers(
      route.area,
    );

    if (availableDrivers.length === 0) {
      throw new Error('No available drivers for replacement in ' + route.area);
    }

    const replacementDriver = availableDrivers[0]; // Top performer (ordered by performance)

    // Reassign route to replacement driver
    await this.routesService.update(offer.routeId, {
      driverId: replacementDriver.id,
    });

    // Update original driver status
    await this.prisma.driver.update({
      where: { id: offer.driverId },
      data: { status: 'OFF_DUTY' },
    });

    // Update replacement driver status
    await this.prisma.driver.update({
      where: { id: replacementDriver.id },
      data: { status: 'ON_ROUTE' },
    });

    // Update VTO offer
    const updated = await this.prisma.vTOOffer.update({
      where: { id: offerId },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        replacementDriverId: replacementDriver.id,
      },
      include: {
        driver: true,
      },
    });

    // Log to ADP (demo mode: log to console, production: API call)
    this.logToADP({
      driverId: offer.driverId,
      employeeId: offer.driver.employeeId,
      date: route.date,
      action: 'VTO_ACCEPTED',
      hoursExcused: 10, // Standard route duration
      isDemoMode: process.env.DEMO_MODE === 'true',
    });

    return {
      offer: updated,
      replacement: {
        id: replacementDriver.id,
        employeeId: replacementDriver.employeeId,
        name: replacementDriver.name,
      },
    };
  }

  /**
   * Establish VTO decline workflow to support offer rejection.
   * Best for: Updating offer status without driver reassignment.
   */
  async declineOffer(offerId: string) {
    return this.prisma.vTOOffer.update({
      where: { id: offerId },
      data: {
        status: 'DECLINED',
      },
    });
  }

  /**
   * Establish expired offer cleanup to support automatic status management.
   * Best for: Scheduled job to mark expired offers (runs every hour).
   */
  async markExpiredOffers() {
    const result = await this.prisma.vTOOffer.updateMany({
      where: {
        status: 'PENDING',
        expiresAt: {
          lt: new Date(),
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    return {
      markedExpired: result.count,
    };
  }

  /**
   * Establish ADP logging to support time-off record keeping.
   * Best for: Demo mode console logging, production ADP API integration.
   */
  private logToADP(data: {
    driverId: string;
    employeeId: string;
    date: Date;
    action: string;
    hoursExcused: number;
    isDemoMode: boolean;
  }) {
    if (data.isDemoMode) {
      console.log('[ADP DEMO] VTO Log:', {
        employeeId: data.employeeId,
        date: data.date.toISOString().split('T')[0],
        action: data.action,
        hours: data.hoursExcused,
        timestamp: new Date().toISOString(),
      });
    } else {
      // TODO: Production ADP API integration
      // await adpClient.recordTimeOff({ ... })
      console.warn('[ADP] Production integration not yet implemented');
    }
  }
}
