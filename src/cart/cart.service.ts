
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';


@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async createOrGetPendingCart(userId: number) {
    const existing = await this.prisma.cart.findFirst({
      where: {
        userId,
        status: 'PENDING', 
      },
      include: {
        items: { include: { product: true } },
      },
    });
    if (existing) return existing;
    return this.prisma.cart.create({
      data: { userId },
      include: {
        items: { include: { product: true } },
      },
    });
  }

  async addProduct(userId: number, productId: number, quantity: number) {
  const cart = await this.createOrGetPendingCart(userId);
  const product = await this.prisma.product.findUnique({
    where: { id: productId },
  });
  if (!product) {
    throw new NotFoundException('Product not found');
  }
  if (!product.active) {
    throw new ForbiddenException('Product is inactive');
  }
  if (product.stock !== null && quantity > product.stock) {
    throw new ForbiddenException('Requested quantity exceeds available stock');
  }
  const existingItem = await this.prisma.cartProduct.findFirst({
    where: {
      cartId: cart.id,
      productId,
    },
  });
  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (product.stock !== null && newQty > product.stock) {
      throw new ForbiddenException('Updated quantity exceeds available stock');
    }
    await this.prisma.cartProduct.update({
      where: { id: existingItem.id },
      data: { quantity: newQty },
    });
  } else {
    await this.prisma.cartProduct.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });
  }
  return this.recalculateTotal(cart.id);
}


  async recalculateTotal(cartId: number) {
    const items = await this.prisma.cartProduct.findMany({
      where: { cartId },
      include: { product: true },
    });
    const total = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    return this.prisma.cart.update({
      where: { id: cartId },
      data: { total },
      include: {
        items: { include: { product: true } },
      },
    });
  }

  async getCartByUser(userId: number) {
    return this.prisma.cart.findFirst({
      where: {
        userId,
        status: 'PENDING',
      },
      include: {
        items: { include: { product: true } },
      },
    });
  }

  async removeProduct(userId: number, productId: number) {
    const cart = await this.getCartByUser(userId);
    if (!cart) throw new NotFoundException('No pending cart found');
    const item = await this.prisma.cartProduct.findFirst({
      where: {
        cartId: cart.id,
        productId,
      },
    });
    if (!item) throw new NotFoundException('Product not in cart');
    await this.prisma.cartProduct.delete({ where: { id: item.id } });
    return this.recalculateTotal(cart.id);
  }

  async updateQuantity(userId: number, productId: number, quantity: number) {
  const cart = await this.getCartByUser(userId);
  if (!cart) throw new NotFoundException('No pending cart found');

  const item = await this.prisma.cartProduct.findFirst({
    where: { cartId: cart.id, productId },
    include: { product: true },
  });

  if (!item) throw new NotFoundException('Product not in cart');
  if (item.product.stock !== null && quantity > item.product.stock) {
    throw new ForbiddenException('Requested quantity exceeds available stock');
  }

  await this.prisma.cartProduct.update({
    where: { id: item.id },
    data: { quantity },
  });

  return this.recalculateTotal(cart.id);
}

}
