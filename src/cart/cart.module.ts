
import { Module, forwardRef } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from '../auth/strategies/jwt.strategy';
import { DeliveryModule } from 'src/Delivery/delivery.module';

@Module({
  imports: [
    PrismaModule, 
    JwtModule.register({}),
    forwardRef(() => DeliveryModule),
  ],
  exports: [CartService],
  controllers: [CartController],
  providers: [CartService, JwtStrategy],
})
export class CartModule {}
