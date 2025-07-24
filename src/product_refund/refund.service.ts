import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRefundDto } from './dto/create-refund.dto';
import { UpdateRefundDto } from './dto/update-refund.dto';
import { CartService } from 'src/cart/cart.service';

@Injectable()
export class RefundService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => CartService))
    private cartService: CartService,
  ) {}

  async create(dto: CreateRefundDto) {
    const refund = await this.prisma.refund.create({
      data: dto,
    });
    await this.cartService.updateCartStatus(dto.cartId);
    return refund;
  }

  findAll() {
    return this.prisma.refund.findMany({
      include: {
        cart: true,
        product: true,
        user: true,
      },
    });
  }

  findOne(id: number) {
    if (!id || isNaN(id)) {
      throw new Error('ID inválido');
    }
    return this.prisma.refund.findUnique({
      where: { id },
      include: {
        cart: true,
        product: true,
        user: true,
      },
    });
  }

  async update(id: number, dto: UpdateRefundDto) {
    const refund = await this.prisma.refund.update({
      where: { id },
      data: dto,
    });
    await this.cartService.updateCartStatus(refund.cartId);
    return refund;
  }

async remove(id: number) {
  const refund = await this.findOne(id);
  if (!refund) {
    throw new NotFoundException(`Refund with ID ${id} not found`);
  }
  await this.prisma.refund.delete({
    where: { id },
  });
  await this.cartService.updateCartStatus(refund.cart.id);
  return refund;
}


  findByCart(cartId: number) {
    return this.prisma.refund.findMany({
      where: { cartId },
      include: {
        product: true,
        user: true,
      },
    });
  }

  async getRefundsByDateRange(start: Date, end: Date, order: 'asc' | 'desc') {
    return this.prisma.refund.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        createdAt: order,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
      },
    });
  }
}
