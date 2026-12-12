import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecapService {
  private readonly logger = new Logger(RecapService.name);
  constructor(private prisma: PrismaService) {}

  // MVP: rekap semua toko setiap hari pukul 23:59 waktu server.
  // Untuk jam tutup toko per pengguna dan multi-timezone, gunakan scheduler per toko/queue.
  @Cron('59 23 * * *')
  async createDailyRecaps() {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const start = new Date(yesterday); start.setHours(0,0,0,0);
    const end = new Date(yesterday); end.setHours(23,59,59,999);
    const users = await this.prisma.user.findMany({ where: { isVip: true }, select: { id: true } });
    for (const user of users) {
      const sales = await this.prisma.sale.findMany({ where: { userId: user.id, soldAt: { gte: start, lte: end } }, include: { items: true } });
      const revenue = sales.reduce((s,x)=>s+Number(x.total),0);
      const count = sales.reduce((s,x)=>s+x.items.reduce((a,i)=>a+i.quantity,0),0);
      await this.prisma.dailyRecap.upsert({
        where: { userId_recapDate: { userId: user.id, recapDate: start } },
        update: { totalRevenue: revenue, itemsSold: count },
        create: { userId: user.id, recapDate: start, totalRevenue: revenue, itemsSold: count },
      });
    }
    this.logger.log('Daily recaps generated');
  }
}
