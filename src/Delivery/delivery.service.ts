import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDeliveryDto) {
    return this.prisma.delivery.create({
      data: dto,
    });
  }

  findAll() {
    return this.prisma.delivery.findMany({
      include: {
        cart: true,
        confirmationImgs: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.delivery.findUnique({
      where: { id },
      include: {
        cart: true,
        confirmationImgs: true,
      },
    });
  }

  update(id: number, dto: UpdateDeliveryDto) {
    return this.prisma.delivery.update({
      where: { id },
      data: dto,
    });
  }

  remove(id: number) {
    return this.prisma.delivery.delete({
      where: { id },
    });
  }
}