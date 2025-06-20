import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentPartDto, UpdatePaymentPartDto } from './dto/payment-part.dto';

@Injectable()
export class PaymentPartService {
  constructor(private prisma: PrismaService) {}

  create(data: CreatePaymentPartDto) {
    return this.prisma.paymentPart.create({ data });
  }

  findAll() {
    return this.prisma.paymentPart.findMany({
      include: { payment: true },
    });
  }

  findOne(id: number) {
    return this.prisma.paymentPart.findUnique({
      where: { id },
      include: { payment: true },
    });
  }

  async update(id: number, data: UpdatePaymentPartDto) {
    const existing = await this.prisma.paymentPart.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Payment part not found');
    return this.prisma.paymentPart.update({ where: { id }, data });
  }

  async remove(id: number) {
    const existing = await this.prisma.paymentPart.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Payment part not found');
    return this.prisma.paymentPart.delete({ where: { id } });
  }

  
}
