import { Module } from '@nestjs/common';
import { PaymentPartService } from './payment-part.service';
import { PaymentPartController } from './payment-part.controller';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Module({
  controllers: [PaymentPartController],
  providers: [PaymentPartService, PrismaService, CloudinaryService],
})
export class PaymentPartModule {}