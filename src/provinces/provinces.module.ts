import { Module } from '@nestjs/common';
import { ProvincesService } from './provinces.service';
import { ProvincesController } from './provinces.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { CartModule } from 'src/cart/cart.module';

@Module({
  imports: [CartModule],
  controllers: [ProvincesController],
  providers: [ProvincesService, PrismaService],
  exports: [ProvincesService],
})
export class ProvincesModule {}
