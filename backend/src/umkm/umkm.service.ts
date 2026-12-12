import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto, ProductDto, StoreSettingsDto } from './dto';

@Injectable()
export class UmkmService {
  constructor(private prisma: PrismaService) {}
  products(userId: string) { return this.prisma.product.findMany({ where: { userId }, orderBy: { name: 'asc' } }); }
  addProduct(userId: string, dto: ProductDto) { return this.prisma.product.create({ data: { userId, ...dto } }); }
  async updateProduct(userId: string, id: string, dto: ProductDto) {
    const p = await this.prisma.product.findFirst({ where: { id, userId } });
    if (!p) throw new NotFoundException('Produk tidak ditemukan');
    return this.prisma.product.update({ where: { id }, data: dto });
  }
  async adjustStock(userId: string, id: string, quantity: number) {
    const p = await this.prisma.product.findFirst({ where: { id, userId } });
    if (!p) throw new NotFoundException('Produk tidak ditemukan');
    const next = p.stock + quantity;
    if (next < 0) throw new BadRequestException('Stok tidak mencukupi');
    return this.prisma.product.update({ where: { id }, data: { stock: next } });
  }
  async createSale(userId: string, dto: CreateSaleDto) {
    if (!dto.items?.length) throw new BadRequestException('Keranjang kosong');
    return this.prisma.$transaction(async tx => {
      let total = 0;
      const lines: any[] = [];
      for (const line of dto.items) {
        const product = await tx.product.findFirst({ where: { id: line.productId, userId } });
        if (!product) throw new NotFoundException('Produk tidak ditemukan');
        if (product.stock < line.quantity) throw new BadRequestException(`Stok ${product.name} tidak mencukupi`);
        const unitPrice = Number(product.price);
        const subtotal = unitPrice * line.quantity;
        total += subtotal;
        lines.push({ productId: product.id, productName: product.name, unitPrice, quantity: line.quantity, subtotal });
        await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: line.quantity } } });
      }
      const sale = await tx.sale.create({ data: { userId, total, items: { create: lines } }, include: { items: true } });
      // Sesuai permintaan: setiap checkout tercatat sebagai pemasukan agar saldo dashboard ikut bertambah.
      await tx.transaction.create({ data: { userId, type: 'INCOME', title: `Penjualan UMKM #${sale.id.slice(0,8)}`, amount: total, category: 'Penjualan UMKM', transactionDate: sale.soldAt } });
      return sale;
    });
  }
  async today(userId: string) {
    const now = new Date(); const start = new Date(now); start.setHours(0,0,0,0);
    const end = new Date(now); end.setHours(23,59,59,999);
    const sales = await this.prisma.sale.findMany({ where: { userId, soldAt: { gte: start, lte: end } }, include: { items: true } });
    return { totalRevenue: sales.reduce((s,x)=>s+Number(x.total),0), salesCount: sales.length,
      itemsSold: sales.reduce((s,x)=>s+x.items.reduce((a,i)=>a+i.quantity,0),0) };
  }
  async getSettings(userId: string) {
    return this.prisma.storeSettings.upsert({ where: { userId }, update: {}, create: { userId } });
  }
  async saveSettings(userId: string, dto: StoreSettingsDto) {
    return this.prisma.storeSettings.upsert({ where: { userId }, update: dto, create: { userId, ...dto } });
  }
  recaps(userId: string) { return this.prisma.dailyRecap.findMany({ where: { userId }, orderBy: { recapDate: 'desc' }, take: 90 }); }
}
