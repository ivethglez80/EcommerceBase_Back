import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePaymentPartDto,
  UpdatePaymentPartDto,
} from './dto/payment-part.dto';
import { PaymentMethod } from '@prisma/client';

@Injectable()
export class PaymentPartService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePaymentPartDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: data.paymentId },
      select: { cartId: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
   const part = await this.prisma.paymentPart.create({
  data: {
    paymentId: data.paymentId,
    method: data.method,
    amount: data.amount,
    transactionId: data.transactionId,
    proofUrl: data.proofUrl,
  },
});
    await this.checkIfCartShouldBeMarkedAsPaid(payment.cartId);
    return part;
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
    const existing = await this.prisma.paymentPart.findUnique({
      where: { id },
      include: {
        payment: { select: { cartId: true } },
      },
    });
    if (!existing) throw new NotFoundException('Payment part not found');
    const updated = await this.prisma.paymentPart.update({
      where: { id },
      data,
    });
    await this.checkIfCartShouldBeMarkedAsPaid(existing.payment.cartId);
    return updated;
  }

  async remove(id: number) {
    const existing = await this.prisma.paymentPart.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Payment part not found');
    return this.prisma.paymentPart.delete({ where: { id } });
  }

  private async checkIfCartShouldBeMarkedAsPaid(cartId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        payments: {
          where: { status: 'COMPLETED' },
          include: { paymentParts: true },
        },
      },
    });
    if (!cart) return;
    const totalPaid = cart.payments.reduce((sum, payment) => {
      if (payment.paymentParts.length > 0) {
        return sum + payment.paymentParts.reduce((s, p) => s + p.amount, 0);
      }
      return sum + payment.amount;
    }, 0);
    if (totalPaid >= cart.total && cart.status !== 'COMPLETED') {
      await this.prisma.cart.update({
        where: { id: cartId },
        data: { status: 'COMPLETED' },
      });
    }
  }
}
