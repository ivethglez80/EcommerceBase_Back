import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PublicSubscriptionService } from './public-subscription.service';
import { PublicSubscriptionController } from './public-subscription.controller';

@Module({
  imports: [PrismaModule],
  controllers: [PublicSubscriptionController],
  providers: [PublicSubscriptionService],
})
export class PublicSubscriptionModule {}
