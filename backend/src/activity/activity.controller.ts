import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
@Controller('activity-logs')
@UseGuards(JwtAuthGuard)
export class ActivityController {
  constructor(private prisma: PrismaService) {}
  @Get() list(@Req() req: any) { return this.prisma.activityLog.findMany({ where: { userId: req.user.sub }, orderBy: { createdAt: 'desc' }, take: 300 }); }
  @Post() create(@Req() req: any, @Body() body: any) { return this.prisma.activityLog.create({ data: { userId: req.user.sub, action: String(body.action || 'CREATE').slice(0,40), entity: String(body.entity || 'DATA').slice(0,60), entityId: body.entityId ? String(body.entityId).slice(0,100) : null, description: String(body.description || 'Aktivitas').slice(0,255), beforeData: body.beforeData ?? undefined, afterData: body.afterData ?? undefined } }); }
}
