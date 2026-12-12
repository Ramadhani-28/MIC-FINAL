import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RegisterWithMigrationDto } from './dto';
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto); }
  @Post('register-with-migration') registerWithMigration(@Body() body: RegisterWithMigrationDto) { return this.auth.registerWithMigration(body.account, body.guestData); }
  @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto); }
}
