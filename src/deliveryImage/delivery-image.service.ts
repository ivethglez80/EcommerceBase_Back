import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryImageDto } from './dto/create-delivery-image.dto';
import { UpdateDeliveryImageDto } from './dto/update-delivery-image.dto';

@Injectable()
export class DeliveryImageService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDeliveryImageDto) {
    return this.prisma.deliveryImage.create({ data: dto });
  }

  findAll() {
    return this.prisma.deliveryImage.findMany({ include: { delivery: true } });
  }

  findOne(id: number) {
    return this.prisma.deliveryImage.findUnique({ where: { id }, include: { delivery: true } });
  }

  update(id: number, dto: UpdateDeliveryImageDto) {
    return this.prisma.deliveryImage.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.deliveryImage.delete({ where: { id } });
  }
}