import { IsArray, IsInt, IsNumber, IsString, MaxLength, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
export class ProductDto {
  @IsString() @MaxLength(120) name: string;
  @Type(() => Number) @IsNumber() @Min(0) price: number;
  @Type(() => Number) @IsInt() @Min(0) stock: number;
}
export class StockDto {
  @Type(() => Number) @IsInt() quantity: number;
}
class SaleLineDto {
  @IsString() productId: string;
  @Type(() => Number) @IsInt() @Min(1) quantity: number;
}
export class CreateSaleDto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => SaleLineDto) items: SaleLineDto[];
}
export class StoreSettingsDto {
  @IsString() @MaxLength(120) storeName: string;
  @IsString() closingTime: string;
  @IsString() timezone: string;
}
