import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';
export enum TxType { INCOME='INCOME', EXPENSE='EXPENSE' }
export class CreateTransactionDto {
  @IsEnum(TxType) type: TxType;
  @IsString() @MaxLength(120) title: string;
  @Type(() => Number) @IsNumber() @Min(1) amount: number;
  @IsString() @MaxLength(80) category: string;
  @IsDateString() transactionDate: string;
}

export class UpdateTransactionDto {
  @IsOptional() @IsString() @MaxLength(120) title?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) amount?: number;
  @IsOptional() @IsString() @MaxLength(80) category?: string;
  @IsOptional() @IsDateString() transactionDate?: string;
}
