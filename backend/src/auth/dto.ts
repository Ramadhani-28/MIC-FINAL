import { IsEmail, IsObject, IsString, MinLength, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class RegisterDto {
  @IsString() @MaxLength(100) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
}
export class LoginDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
}
export class RegisterWithMigrationDto {
  @ValidateNested() @Type(() => RegisterDto) account: RegisterDto;
  @IsObject() guestData: Record<string, any>;
}
