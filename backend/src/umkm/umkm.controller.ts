import { Body, Controller, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UmkmService } from './umkm.service';
import { VipGuard } from './vip.guard';
import { CreateSaleDto, ProductDto, StockDto, StoreSettingsDto } from './dto';
@Controller('umkm')
@UseGuards(JwtAuthGuard, VipGuard)
export class UmkmController {
  constructor(private service: UmkmService) {}
  @Get('products') products(@Req() req: any) { return this.service.products(req.user.sub); }
  @Post('products') addProduct(@Req() req: any, @Body() dto: ProductDto) { return this.service.addProduct(req.user.sub, dto); }
  @Put('products/:id') updateProduct(@Req() req: any, @Param('id') id: string, @Body() dto: ProductDto) { return this.service.updateProduct(req.user.sub, id, dto); }
  @Patch('products/:id/stock') stock(@Req() req: any, @Param('id') id: string, @Body() dto: StockDto) { return this.service.adjustStock(req.user.sub, id, dto.quantity); }
  @Post('sales') sale(@Req() req: any, @Body() dto: CreateSaleDto) { return this.service.createSale(req.user.sub, dto); }
  @Get('summary/today') summary(@Req() req: any) { return this.service.today(req.user.sub); }
  @Get('settings') settings(@Req() req: any) { return this.service.getSettings(req.user.sub); }
  @Put('settings') saveSettings(@Req() req: any, @Body() dto: StoreSettingsDto) { return this.service.saveSettings(req.user.sub, dto); }
  @Get('recaps') recaps(@Req() req: any) { return this.service.recaps(req.user.sub); }
}
