import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Establish global Prisma database client to support scalable data access across all modules.
 * Best for: Centralized database connection management with automatic cleanup on shutdown.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
