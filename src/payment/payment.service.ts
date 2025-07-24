import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto, UpdatePaymentDto } from './dto/payment.dto';
import { CartService } from 'src/cart/cart.service';

@Injectable()
export class PaymentService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => CartService))
    private cartService: CartService,
  ) {}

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
    await this.cartService.updateCartStatus(dto.cartId);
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
    await this.cartService.updateCartStatus(payment.cartId);
    return updated;
  }

  async remove(id: number) {
    const payment = await this.findOne(id);
    if (!payment) throw new NotFoundException('Payment not found');
    await this.prisma.payment.delete({ where: { id } });
    await this.cartService.updateCartStatus(payment.cartId);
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
