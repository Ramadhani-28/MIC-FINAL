import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto';
@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}
  list(userId: string) { return this.prisma.transaction.findMany({ where: { userId }, orderBy: { transactionDate: 'desc' } }); }
  async create(userId: string, dto: CreateTransactionDto) {
    const created = await this.prisma.transaction.create({ data: { userId, ...dto, transactionDate: new Date(dto.transactionDate) } });
    await this.prisma.activityLog.create({ data: { userId, action: 'CREATE', entity: 'TRANSACTION', entityId: created.id, description: `Menambahkan transaksi: ${created.title}`, afterData: created as any } });
    return created;
  }
  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const found = await this.prisma.transaction.findFirst({ where: { id, userId } });
    if (!found) throw new NotFoundException('Transaksi tidak ditemukan');
    const updated = await this.prisma.transaction.update({ where: { id }, data: { ...dto, ...(dto.transactionDate ? { transactionDate: new Date(dto.transactionDate) } : {}) } });
    await this.prisma.activityLog.create({ data: { userId, action: 'UPDATE', entity: 'TRANSACTION', entityId: id, description: `Mengubah transaksi: ${updated.title}`, beforeData: found as any, afterData: updated as any } });
    return updated;
  }
  async remove(userId: string, id: string) {
    const found = await this.prisma.transaction.findFirst({ where: { id, userId } });
    if (!found) throw new NotFoundException('Transaksi tidak ditemukan');
    await this.prisma.$transaction([this.prisma.activityLog.create({ data: { userId, action: 'DELETE', entity: 'TRANSACTION', entityId: id, description: `Menghapus transaksi: ${found.title}`, beforeData: found as any } }), this.prisma.transaction.delete({ where: { id } })]);
    return { message: 'Transaksi dihapus' };
  }
}
