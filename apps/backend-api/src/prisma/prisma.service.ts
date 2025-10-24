import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Establish type-safe Prisma database client with lifecycle management.
 * Best for: Automatic connection pooling and graceful shutdown handling.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Establish data cleanup utility to remove all dummy data from database.
   * Best for: Resetting demo environment to production-ready state.
   */
  async cleanDummyData(): Promise<void> {
    await this.user.deleteMany({ where: { isDummyData: true } });
    await this.driver.deleteMany({ where: { isDummyData: true } });
    await this.route.deleteMany({ where: { isDummyData: true } });
    await this.vTOOffer.deleteMany({ where: { isDummyData: true } });
    await this.rescueAssignment.deleteMany({ where: { isDummyData: true } });
    await this.address.deleteMany({ where: { isDummyData: true } });
  }
}
