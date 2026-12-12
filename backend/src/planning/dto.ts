import { IsDateString, IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateBudgetDto { @IsString() @MaxLength(120) name: string; @IsString() @MaxLength(80) category: string; @Type(() => Number) @IsNumber() @Min(1) amount: number; @IsIn(['WEEKLY','MONTHLY']) period: string; }
export class CreateGoalDto { @IsString() @MaxLength(120) name: string; @Type(() => Number) @IsNumber() @Min(1) targetAmount: number; @Type(() => Number) @IsNumber() @Min(0) savedAmount: number; @IsOptional() @IsDateString() targetDate?: string; }
export class DepositDto { @Type(() => Number) @IsNumber() @Min(1) amount: number; }
