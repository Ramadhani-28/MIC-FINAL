import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PlanningService } from './planning.service';
import { CreateBudgetDto, CreateGoalDto, DepositDto } from './dto';
@Controller('planning') @UseGuards(JwtAuthGuard)
export class PlanningController {
 constructor(private service:PlanningService){}
 @Get('budgets') budgets(@Req() r:any){return this.service.budgets(r.user.sub)}
 @Post('budgets') createBudget(@Req() r:any,@Body() d:CreateBudgetDto){return this.service.createBudget(r.user.sub,d)}
 @Delete('budgets/:id') deleteBudget(@Req() r:any,@Param('id') id:string){return this.service.deleteBudget(r.user.sub,id)}
 @Get('goals') goals(@Req() r:any){return this.service.goals(r.user.sub)}
 @Post('goals') createGoal(@Req() r:any,@Body() d:CreateGoalDto){return this.service.createGoal(r.user.sub,d)}
 @Patch('goals/:id/deposit') deposit(@Req() r:any,@Param('id') id:string,@Body() d:DepositDto){return this.service.deposit(r.user.sub,id,d.amount)}
 @Delete('goals/:id') deleteGoal(@Req() r:any,@Param('id') id:string){return this.service.deleteGoal(r.user.sub,id)}
}
