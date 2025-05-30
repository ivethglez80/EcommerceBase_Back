import { Module } from '@nestjs/common';
import { DeliveryImageService } from './delivery-image.service';
import { DeliveryImageController } from './delivery-image.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [DeliveryImageController],
  providers: [DeliveryImageService, PrismaService],
})
export class DeliveryImageModule {}