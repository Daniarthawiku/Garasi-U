import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AiModule } from './ai/ai.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { FuelLogsModule } from './fuel-logs/fuel-logs.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ServiceLogsModule } from './service-logs/service-logs.module.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'default',
          ttl: 60_000,
          limit: 5,
        },
      ],
      errorMessage: 'Too many login attempts. Please try again in a minute.',
    }),
    PrismaModule,
    AuthModule,
    AiModule,
    VehiclesModule,
    ServiceLogsModule,
    FuelLogsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
