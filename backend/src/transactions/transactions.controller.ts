import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto';
@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private service: TransactionsService) {}
  @Get() list(@Req() req: any) { return this.service.list(req.user.sub); }
  @Post() create(@Req() req: any, @Body() dto: CreateTransactionDto) { return this.service.create(req.user.sub, dto); }
  @Put(':id') update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateTransactionDto) { return this.service.update(req.user.sub, id, dto); }
  @Delete(':id') remove(@Req() req: any, @Param('id') id: string) { return this.service.remove(req.user.sub, id); }
}
