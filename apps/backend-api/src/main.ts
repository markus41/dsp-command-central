import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Establish DSP Command Central backend API service.
 * Best for: Unified operations platform supporting real-time route monitoring,
 * VTO workflow automation, and rescue operations coordination.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true, // Enable CORS for web dashboard and mobile app
  });

  // Global validation pipe for request DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties not in DTO
      forbidNonWhitelisted: true, // Throw error on unknown properties
      transform: true, // Auto-transform payloads to DTO instances
    }),
  );

  // API prefix
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`
  ┌─────────────────────────────────────────────┐
  │  DSP Command Central API                    │
  │  Running on: http://localhost:${port}       │
  │  Environment: ${process.env.NODE_ENV || 'development'}                 │
  │  Demo Mode: ${process.env.DEMO_MODE === 'true' ? '🎭 ENABLED' : '❌ DISABLED'}        │
  └─────────────────────────────────────────────┘
  `);
}

bootstrap();
