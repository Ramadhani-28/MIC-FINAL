import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UmkmController } from './umkm.controller';
import { UmkmService } from './umkm.service';
import { VipGuard } from './vip.guard';
import { RecapService } from './recap.service';
@Module({ imports: [AuthModule], controllers: [UmkmController], providers: [UmkmService, VipGuard, RecapService] })
export class UmkmModule {}
