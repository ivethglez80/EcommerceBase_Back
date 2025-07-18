import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDeliveryDto, userId: number, role: string) {
  if (dto.addressId) {
    const address = await this.prisma.address.findUnique({
      where: { id: dto.addressId },
    });
    if (!address) {
      throw new Error('Dirección no encontrada');
    }
    if (role !== 'ADMIN' && address.userId !== userId) {
      throw new Error('No puedes asignar una dirección que no es tuya');
    }
  }

  return this.prisma.delivery.create({
    data: {
      cartId: dto.cartId,
      method: dto.method,
      addressId: dto.addressId,
      personName: dto.personName,
      personPhone: dto.personPhone,
      deliveryStatus: dto.deliveryStatus,
    },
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

 async assignAddress(deliveryId: number, addressId: number, userId: number, role: string) {
  const address = await this.prisma.address.findUnique({
    where: { id: addressId },
  });
  if (!address) {
    throw new Error('Dirección no encontrada');
  }
  if (role !== 'ADMIN' && address.userId !== userId) {
    throw new Error('No puedes asignar una dirección que no es tuya');
  }
  return this.prisma.delivery.update({
    where: { id: deliveryId },
    data: { addressId },
  });
}

async findByCartId(cartId: number) {
  return this.prisma.delivery.findUnique({
    where: { cartId },
    include: {
      confirmationImgs: true,
      cart: true,
    },
  });
}


}