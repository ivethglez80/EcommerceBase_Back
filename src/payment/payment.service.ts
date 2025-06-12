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
      },
    });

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
    await this.findOne(id); 
    return this.prisma.payment.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id); 
    return this.prisma.payment.delete({ where: { id } });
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


}