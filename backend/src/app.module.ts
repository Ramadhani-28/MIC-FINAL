import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TransactionsModule } from './transactions/transactions.module';
import { UmkmModule } from './umkm/umkm.module';
import { PlanningModule } from './planning/planning.module';
import { ActivityModule } from './activity/activity.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule, AuthModule, TransactionsModule, UmkmModule, PlanningModule, ActivityModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
