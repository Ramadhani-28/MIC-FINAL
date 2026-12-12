import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email sudah terdaftar');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({ data: { name: dto.name, email, passwordHash } });
    return this.issue(user);
  }
  async registerWithMigration(dto: RegisterDto, guestData: any) {
    const email = dto.email.toLowerCase();
    const sessionId = String(guestData?.sessionId || '');
    if (!sessionId) throw new BadRequestException('ID sesi Guest tidak ditemukan');
    const previous = await this.prisma.migrationReceipt.findUnique({ where: { sessionId }, include: { user: true } });
    if (previous) {
      if (previous.email !== email) throw new ConflictException('Sesi Guest ini sudah dipindahkan ke email lain');
      if (!(await bcrypt.compare(dto.password, previous.user.passwordHash))) throw new UnauthorizedException('Password tidak sesuai untuk melanjutkan migrasi');
      return this.issue(previous.user);
    }
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email sudah terdaftar');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({ data: { name: dto.name, email, passwordHash } });
    try {
      await this.prisma.$transaction(async (tx) => {
        const transactions = Array.isArray(guestData?.transactions) ? guestData.transactions : [];
        const products = Array.isArray(guestData?.products) ? guestData.products : [];
        const sales = Array.isArray(guestData?.sales) ? guestData.sales : [];
        const budgets = Array.isArray(guestData?.budgets) ? guestData.budgets : [];
        const goals = Array.isArray(guestData?.savingsGoals) ? guestData.savingsGoals : [];
        const logs = Array.isArray(guestData?.activityLogs) ? guestData.activityLogs : [];
        const productIds = new Map<string, string>();
        const cleanDate = (v: any, fallback = new Date()) => { const d = v ? new Date(v) : fallback; return Number.isNaN(d.getTime()) ? fallback : d; };
        for (const p of products) {
          const created = await tx.product.create({ data: { userId: user.id, name: String(p.name || 'Produk').slice(0,120), price: Math.max(0, Number(p.price)||0), stock: Math.max(0, Math.floor(Number(p.stock)||0)) } });
          if (p.id) productIds.set(String(p.id), created.id);
        }
        for (const t of transactions) await tx.transaction.create({ data: { userId: user.id, type: t.type === 'INCOME' ? 'INCOME' : 'EXPENSE', title: String(t.title||'Transaksi').slice(0,120), amount: Math.max(0.01, Number(t.amount)||0.01), category: String(t.category||'Lainnya').slice(0,80), transactionDate: cleanDate(t.transactionDate) } });
        for (const b of budgets) await tx.budget.create({ data: { userId: user.id, name: String(b.name||'Anggaran').slice(0,120), category: String(b.category||'Lainnya').slice(0,80), amount: Math.max(1,Number(b.amount)||1), period: b.period === 'WEEKLY' ? 'WEEKLY' : 'MONTHLY' } });
        for (const g of goals) await tx.savingsGoal.create({ data: { userId: user.id, name: String(g.name||'Target').slice(0,120), targetAmount: Math.max(1,Number(g.targetAmount)||1), savedAmount: Math.max(0,Number(g.savedAmount)||0), targetDate: g.targetDate ? cleanDate(g.targetDate) : null } });
        for (const sale of sales) {
          const items = (Array.isArray(sale.items) ? sale.items : []).map((i: any) => ({ oldProductId: String(i.productId||''), name: String(i.productName||'Produk').slice(0,120), price: Math.max(0,Number(i.unitPrice)||0), quantity: Math.max(1,Math.floor(Number(i.quantity)||1)), subtotal: Math.max(0,Number(i.subtotal)||0) }));
          if (items.some((i:any) => !productIds.has(i.oldProductId))) throw new Error('Produk pada riwayat penjualan tidak ditemukan saat migrasi');
          await tx.sale.create({ data: { userId: user.id, total: items.reduce((a:number,i:any)=>a+i.subtotal,0), soldAt: cleanDate(sale.soldAt), items: { create: items.map((i:any) => ({ productId: productIds.get(i.oldProductId)!, productName: i.name, unitPrice: i.price, quantity: i.quantity, subtotal: i.subtotal })) } } });
        }
        const settings = guestData?.storeSettings;
        if (settings) await tx.storeSettings.create({ data: { userId: user.id, storeName: String(settings.storeName||'Toko Saya').slice(0,120), closingTime: String(settings.closingTime||'21:00'), timezone: String(settings.timezone||'Asia/Jakarta') } });
        for (const r of (Array.isArray(guestData?.dailyRecaps) ? guestData.dailyRecaps : [])) await tx.dailyRecap.create({ data: { userId: user.id, recapDate: cleanDate(r.recapDate), totalRevenue: Math.max(0,Number(r.totalRevenue)||0), itemsSold: Math.max(0,Math.floor(Number(r.itemsSold)||0)) } });
        for (const l of logs) await tx.activityLog.create({ data: { userId: user.id, action: String(l.action||'CREATE').slice(0,40), entity: String(l.entity||'DATA').slice(0,60), entityId: l.entityId ? String(l.entityId).slice(0,100) : null, description: String(l.description||'Aktivitas dipindahkan').slice(0,255), beforeData: l.beforeData ?? undefined, afterData: l.afterData ?? undefined, createdAt: cleanDate(l.createdAt) } });
        await tx.activityLog.create({ data: { userId: user.id, action: 'MIGRATE', entity: 'GUEST_SESSION', description: 'Data Guest berhasil dipindahkan ke akun' } });
        await tx.migrationReceipt.create({ data: { sessionId, email, userId: user.id } });
      });
    } catch (error) {
      await this.prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
      throw error;
    }
    return this.issue(user);
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Email atau password salah');
    return this.issue(user);
  }
  private issue(user: any) {
    const accessToken = this.jwt.sign({ sub: user.id, email: user.email, role: user.role, isVip: user.isVip });
    return { accessToken, user: { id: user.id, name: user.name, email: user.email, isVip: user.isVip, vipExpiresAt: user.vipExpiresAt } };
  }
}
