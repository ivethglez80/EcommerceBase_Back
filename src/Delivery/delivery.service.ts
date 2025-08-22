import { Injectable, Inject, forwardRef, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';
import { CartService } from 'src/cart/cart.service';

@Injectable()
export class DeliveryService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => CartService))
    private cartService: CartService,
  ) {}

  async create(dto: CreateDeliveryDto, userId: number, role: string) {
  let shippingCost = 0;
  if (dto.addressId) {
    const address = await this.prisma.address.findUnique({
      where: { id: dto.addressId },
      include: { province: true }, 
    });
    if (!address) throw new Error('Dirección no encontrada');
    if (role !== 'ADMIN' && address.userId !== userId) {
      throw new Error('No puedes asignar una dirección que no es tuya');
    }
    if (address.province) {
      shippingCost = address.province.shippingCost;
    }
  }
  const existingDelivery = await this.prisma.delivery.findUnique({
    where: {
      cartId: dto.cartId,
    },
  });
  if (existingDelivery) {
    const updatedDelivery = await this.prisma.delivery.update({
      where: { cartId: dto.cartId },
      data: {
        method: dto.method,
        addressId: dto.addressId,
        personName: dto.personName,
        personPhone: dto.personPhone,
        deliveryStatus: dto.deliveryStatus,
        deliveryDigital: dto.deliveryDigital ?? false,
        digitalUrl: dto.digitalUrl,
        shippingCost, 
      },
    });
    return updatedDelivery;
  }
  const delivery = await this.prisma.delivery.create({
    data: {
      cartId: dto.cartId,
      method: dto.method,
      addressId: dto.addressId,
      personName: dto.personName,
      personPhone: dto.personPhone,
      deliveryStatus: dto.deliveryStatus,
      deliveryDigital: dto.deliveryDigital ?? false,
      digitalUrl: dto.digitalUrl,
      shippingCost, 
    },
  });
  await this.cartService.updateCartStatus(dto.cartId);
  return delivery;
}



  findAll() {
    return this.prisma.delivery.findMany({
      include: {
        cart: true,
        confirmationImgs: true,
      },
    });
  }

async findOne(id: number) {
  if (!id || isNaN(id)) {
    throw new Error('ID inválido');
  }
  return this.prisma.delivery.findUnique({
    where: { id },
    include: { cart: true }, 
  });
}


  async update(id: number, dto: UpdateDeliveryDto, userId?: number, role?: string) {
  let shippingCost: number | undefined = undefined;
  if (dto.addressId) {
    const address = await this.prisma.address.findUnique({
      where: { id: dto.addressId },
      include: { province: true },
    });
    if (!address) throw new Error('Dirección no encontrada');
    if (role !== 'ADMIN' && address.userId !== userId) {
      throw new Error('No puedes asignar una dirección que no es tuya');
    }
    if (address.province) {
      shippingCost = address.province.shippingCost;
    }
  }
  const updated = await this.prisma.delivery.update({
    where: { id },
    data: {
      ...dto,
      ...(shippingCost !== undefined ? { shippingCost } : {}),
    },
  });
  await this.cartService.updateCartStatus(updated.cartId);
  return updated;
}


  async remove(id: number) {
  const delivery = await this.findOne(id);
  if (!delivery) {
    throw new NotFoundException(`Delivery with ID ${id} not found`);
  }
  await this.prisma.delivery.delete({
    where: { id },
  });
  if (delivery.cart) {
    await this.cartService.updateCartStatus(delivery.cart.id);
  }
  return delivery;
}


  async assignAddress(deliveryId: number, addressId: number, userId: number, role: string) {
    const address = await this.prisma.address.findUnique({
      where: { id: addressId },
    });
    if (!address) throw new Error('Dirección no encontrada');
    if (role !== 'ADMIN' && address.userId !== userId) {
      throw new Error('No puedes asignar una dirección que no es tuya');
    }
    const updatedDelivery = await this.prisma.delivery.update({
      where: { id: deliveryId },
      data: { addressId },
    });
    await this.cartService.updateCartStatus(updatedDelivery.cartId);
    return updatedDelivery;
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

  async markAsDigital(id: number) {
  const delivery = await this.prisma.delivery.update({
    where: { id },
    data: { deliveryDigital: true },
  });

  await this.cartService.updateCartStatus(delivery.cartId);

  return delivery;
}

async setDigitalUrl(id: number, url: string) {
  const delivery = await this.prisma.delivery.update({
    where: { id },
    data: { digitalUrl: url },
  });

  await this.cartService.updateCartStatus(delivery.cartId);

  return delivery;
}


}
