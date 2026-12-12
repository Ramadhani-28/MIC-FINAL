import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class VipGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const user = await this.prisma.user.findUnique({ where: { id: req.user.sub } });
    if (!user?.isVip || (user.vipExpiresAt && user.vipExpiresAt < new Date())) {
      throw new ForbiddenException('Fitur UMKM memerlukan VIP aktif');
    }
    return true;
  }
}
