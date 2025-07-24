import { Module, forwardRef } from '@nestjs/common';
import { RefundService } from './refund.service';
import { RefundController } from './refund.controller';
import { PrismaService } from '../prisma/prisma.service';
import { CartModule } from 'src/cart/cart.module';

@Module({
  imports: [forwardRef(() => CartModule)],
  controllers: [RefundController],
  providers: [RefundService, PrismaService],
})
export class RefundModule {}