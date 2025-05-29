import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCouponDto) {
    return this.prisma.coupon.create({ data: dto });
  }

  async findAll() {
    return this.prisma.coupon.findMany();
  }

  async findOne(id: number) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async update(id: number, dto: UpdateCouponDto) {
    return this.prisma.coupon.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    return this.prisma.coupon.delete({ where: { id } });
  }
}
