import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRefundDto } from './dto/create-refund.dto';
import { UpdateRefundDto } from './dto/update-refund.dto';

@Injectable()
export class RefundService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateRefundDto) {
    return this.prisma.refund.create({
      data: dto,
    });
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

  update(id: number, dto: UpdateRefundDto) {
    return this.prisma.refund.update({
      where: { id },
      data: dto,
    });
  }

  remove(id: number) {
    return this.prisma.refund.delete({
      where: { id },
    });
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