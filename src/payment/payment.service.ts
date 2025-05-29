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
        couponId: dto.couponId,
      },
    });

    return payment;
  }

  findAll() {
    return this.prisma.payment.findMany({
      include: { paymentParts: true, coupon: true, cart: true },
    });
  }

  findOne(id: number) {
    return this.prisma.payment.findUnique({
      where: { id },
      include: { paymentParts: true, coupon: true, cart: true },
    });
  }

  async update(id: number, dto: UpdatePaymentDto) {
    await this.findOne(id); // Validate existence
    return this.prisma.payment.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Validate existence
    return this.prisma.payment.delete({ where: { id } });
  }
}