import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBudgetDto, CreateGoalDto } from './dto';
@Injectable()
export class PlanningService {
 constructor(private prisma: PrismaService) {}
 async budgets(userId:string) {
  const rows=await this.prisma.budget.findMany({where:{userId},orderBy:{createdAt:'desc'}});
  return Promise.all(rows.map(async b=>{const now=new Date();let from=new Date(now);if(b.period==='WEEKLY')from.setDate(from.getDate()-6);else from.setDate(1);from.setHours(0,0,0,0);const tx=await this.prisma.transaction.aggregate({where:{userId,type:'EXPENSE',category:b.category,transactionDate:{gte:from}},_sum:{amount:true}});return {...b,spent:Number(tx._sum.amount||0)}}));
 }
 createBudget(userId:string,d:CreateBudgetDto){return this.prisma.budget.create({data:{userId,...d}})}
 async deleteBudget(userId:string,id:string){const x=await this.prisma.budget.deleteMany({where:{id,userId}});if(!x.count)throw new NotFoundException('Anggaran tidak ditemukan');return {message:'Anggaran dihapus'}}
 goals(userId:string){return this.prisma.savingsGoal.findMany({where:{userId},orderBy:{createdAt:'desc'}})}
 createGoal(userId:string,d:CreateGoalDto){return this.prisma.savingsGoal.create({data:{userId,name:d.name,targetAmount:d.targetAmount,savedAmount:d.savedAmount,targetDate:d.targetDate?new Date(d.targetDate):null}})}
 async deposit(userId:string,id:string,amount:number){const g=await this.prisma.savingsGoal.findFirst({where:{id,userId}});if(!g)throw new NotFoundException('Target tabungan tidak ditemukan');return this.prisma.savingsGoal.update({where:{id},data:{savedAmount:{increment:amount}}})}
 async deleteGoal(userId:string,id:string){const x=await this.prisma.savingsGoal.deleteMany({where:{id,userId}});if(!x.count)throw new NotFoundException('Target tidak ditemukan');return {message:'Target dihapus'}}
}
