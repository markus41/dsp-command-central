import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { DriversModule } from './drivers/drivers.module';
import { RoutesModule } from './routes/routes.module';
import { VTOModule } from './vto/vto.module';
import { RescueModule } from './rescue/rescue.module';
import { HealthModule } from './health/health.module';
import { WebSocketModule } from './websocket/websocket.module';

/**
 * Establish root application module for DSP Command Central API.
 * Best for: Modular architecture supporting scalable operations platform
 * with clear separation of concerns.
 */
@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Core infrastructure
    PrismaModule,

    // Feature modules
    AuthModule,
    DriversModule,
    RoutesModule,
    VTOModule,
    RescueModule,
    HealthModule,
    WebSocketModule,
  ],
})
export class AppModule {}
