import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/payment.dto';
import { UpdatePaymentDto } from './dto/payment.dto';

@Injectable()
export class PaymentService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreatePaymentDto) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: dto.cartId },
    });
    if (!cart) throw new NotFoundException('Cart not found');

    const payment = await this.prisma.payment.create({
      data: {
        cartId: dto.cartId,
        userId,
        amount: dto.amount,        
        status: dto.status ?? 'PENDING',  
      },
    });
    await this.checkIfCartShouldBeMarkedAsPaid(cart.id);
    return payment;
  }

  findAll() {
    return this.prisma.payment.findMany({
      include: { paymentParts: true, cart: true },
    });
  }

  findOne(id: number) {
    return this.prisma.payment.findUnique({
      where: { id },
      include: { paymentParts: true, cart: true },
    });
  }

async update(id: number, dto: UpdatePaymentDto) {
  const payment = await this.findOne(id);
  if (!payment) throw new NotFoundException('Payment not found');
  const updated = await this.prisma.payment.update({
    where: { id },
    data: dto,
  });
  await this.checkIfCartShouldBeMarkedAsPaid(payment.cart.id);
  return updated;
}


  async remove(id: number) {
  const payment = await this.findOne(id);
  if (!payment) throw new NotFoundException('Payment not found');
  await this.prisma.payment.delete({ where: { id } });
  await this.checkIfCartShouldBeMarkedAsPaid(payment.cartId);  
}

  findByCart(cartId: number) {
    return this.prisma.payment.findMany({
      where: { cartId },
      include: {
        paymentParts: true,
        user: true,
      },
    });
  }

  async getPaymentsByDateRange(start: Date, end: Date) {
    return this.prisma.payment.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
        status: 'COMPLETED',
      },
      include: {
        cart: {
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });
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
    if (totalPaid >= cart.total && cart.status !== 'PAID') {
      await this.prisma.cart.update({
        where: { id: cartId },
        data: { status: 'PAID' },
      });
    }
  }
}
