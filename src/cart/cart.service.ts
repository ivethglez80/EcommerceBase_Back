import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DeliveryStatus } from '@prisma/client';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async createOrGetPendingCart(userId: number) {
  try {
    const existing = await this.getPendingCartWithoutPayments(userId);
    return this.recalculateTotal(existing.id);
  } catch (err) {
    if (err instanceof NotFoundException) {
      const created = await this.prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  category: true,
                  productImages: true,
                },
              },
            },
          },
          payments: {
            include: {
              paymentParts: true,
            },
          },
          delivery: {
            include: {
              confirmationImgs: true,
              address: true,
            },
          },
        },
      });
      return this.recalculateTotal(created.id);
    }
    throw err;
  }
}


  async getPendingCartWithoutPayments(userId: number) {
    const cart = await this.prisma.cart.findFirst({
      where: {
        userId,
        status: 'PENDING',
        payments: {
          none: {},
        },
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        coupon: true,
        payments: true,
        delivery: {
          include: {
            confirmationImgs: true,
            address: true,
          },
        },
      },
    });
    if (!cart) {
      throw new NotFoundException(
        'No hay carrito pendiente sin pagos asociados',
      );
    }
    return cart;
  }

  async getPendingCartsWithPayments(userId: number) {
    const carts = await this.prisma.cart.findMany({
      where: {
        userId,
        status: 'PENDING',
        payments: {
          some: {
            status: 'REVIEW',
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        coupon: true,
        payments: {
          include: {
            paymentParts: true,
          },
        },
        delivery: {
          include: {
            confirmationImgs: true,
            address: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return carts;
  }

  async getAllCartsWithPaymentReview() {
    const carts = await this.prisma.cart.findMany({
      where: {
        payments: {
          some: {
            status: 'REVIEW',
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        coupon: true,
        payments: {
          include: {
            paymentParts: true,
          },
        },
        delivery: {
          include: {
            confirmationImgs: true,
            address: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return carts;
  }

  async addProduct(userId: number, dto: AddToCartDto) {
  const cart = await this.createOrGetPendingCart(userId);
  const product = await this.prisma.product.findUnique({
    where: { id: dto.productId },
  });
  if (!product) throw new NotFoundException('Product not found');
  if (!product.active) throw new ForbiddenException('Product is inactive');
  if (!product.digital && product.stock !== null && product.stock < dto.quantity) {
    throw new BadRequestException('Requested quantity exceeds available stock');
  }
  const existingItem = await this.prisma.cartProduct.findFirst({
    where: {
      cartId: cart.id,
      productId: dto.productId,
    },
  });
  if (existingItem && product.digital) {
    throw new ConflictException('Este producto digital ya está en tu carrito');
  }
  if (existingItem) {
    const newQty = existingItem.quantity + dto.quantity;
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
        productId: dto.productId,
        quantity: dto.quantity,
        customerDesign: dto.bgColorId
          ? {
              create: {
                text: dto.text ?? "",
                bgColorId: dto.bgColorId,
                textColorId: dto.textColorId ?? 0,
                textFontId: dto.textFontId ?? 0,
                textFontSize: dto.textFontSize ?? 16,
                borderStyle: dto.borderStyle as any ?? "SOLID",
                borderColorId: dto.borderColorId ?? 0,
                imageId: dto.imageId ?? null,
              },
            }
          : undefined,
      },
    });
  }
  return this.recalculateTotal(cart.id);
}


  async recalculateTotal(cartId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        delivery: {
          include: {
            confirmationImgs: true,
            address: {
            include: {
              province: true, 
            },
          },
          },
        },
        coupon: true,
      },
    });
    if (!cart) throw new NotFoundException('Cart not found');
    const subtotal = cart.items.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0,
    );
    let discount = 0;
    if (cart.coupon && cart.coupon.active) {
      if (cart.coupon.percent) {
        discount = (subtotal * cart.coupon.percent) / 100;
      } else if (cart.coupon.amount) {
        discount = cart.coupon.amount;
      }
    }
    let shippingCost = cart.delivery?.shippingCost ?? 0;
    const total = Math.max(0, subtotal - discount + shippingCost);
    await this.prisma.cart.update({
      where: { id: cartId },
      data: { total },
    });
    const updatedCart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        coupon: true,
        payments: {
          include: {
            paymentParts: true,
          },
        },
        delivery: {
        include: {
          address: {
            include: {
              province: true,
            },
          },
        },
      },
      },
    });
    if (!updatedCart)
      throw new NotFoundException('Cart not found after update');
    return updatedCart;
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
    const cart = await this.getEditableCart(userId);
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
    const cart = await this.getEditableCart(userId);
    if (!cart) throw new NotFoundException('No pending cart found');
    const item = await this.prisma.cartProduct.findFirst({
      where: { cartId: cart.id, productId },
      include: { product: true },
    });
    if (!item) throw new NotFoundException('Product not in cart');
    if (item.product.stock !== null && quantity > item.product.stock) {
      throw new ForbiddenException(
        'Requested quantity exceeds available stock',
      );
    }
    await this.prisma.cartProduct.update({
      where: { id: item.id },
      data: { quantity },
    });
    return this.recalculateTotal(cart.id);
  }

  async applyCouponToCart(userId: number, code: string) {
    const cart = await this.getEditableCart(userId);
    if (!cart) throw new NotFoundException('No pending cart found');
    const coupon = await this.prisma.coupon.findUnique({
      where: { code },
    });
    if (!coupon || !coupon.active) {
      throw new NotFoundException('Invalid or inactive coupon');
    }
    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: coupon.id },
    });
    return this.recalculateTotal(cart.id);
  }

  async removeCouponFromCart(userId: number) {
    const cart = await this.getEditableCart(userId);
    if (!cart) throw new NotFoundException('No pending cart found');

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    });

    return this.recalculateTotal(cart.id);
  }

  async getPendingCartByUserId(userId: number) {
    return this.prisma.cart.findFirst({
      where: {
        userId,
        status: 'PENDING',
      },
      include: {
        items: { include: { product: true } },
        coupon: true,
      },
    });
  }

  async getAllCartsByUser(userId: number) {
    return this.prisma.cart.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
                event: true,
                theme: true,
              },
            },
          },
        },
        coupon: true,
        payments: true,
        refunds: true,
        delivery: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTopSellingProducts() {
    const grouped = await this.prisma.cartProduct.groupBy({
      by: ['productId'],
      where: {
        cart: {
          status: 'COMPLETED',
        },
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: 5,
    });
    const productIds = grouped.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      include: {
        productImages: {
          take: 1,
          orderBy: { id: 'asc' },
        },
      },
    });
    return grouped.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        quantity: item._sum.quantity || 0,
        name: product?.name || '',
        price: product?.price || 0,
        digital: product?.digital || false,
        image: product?.productImages[0]?.url || null,
      };
    });
  }

  async getCartsByDeliveryStatus(statusArray: DeliveryStatus[]) {
    return this.prisma.cart.findMany({
      where: {
        delivery: {
          deliveryStatus: {
            in: statusArray,
          },
        },
      },
      include: {
        items: { include: { product: true } },
        user: true,
        delivery: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDigitalCompletedCarts() {
    return this.prisma.cart.findMany({
      where: {
        payments: {
          some: {
            status: 'COMPLETED',
          },
        },
        items: {
          some: {
            product: {
              digital: true,
            },
          },
        },
      },
      include: {
        user: true,
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getEditableCart(userId: number) {
    return this.prisma.cart.findFirst({
      where: {
        userId,
        status: 'PENDING',
        payments: {
          none: {},
        },
      },
      include: {
        items: { include: { product: true } },
        coupon: true,
      },
    });
  }

  async getCartById(cartId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
          },
        },
        payments: {
          include: {
            paymentParts: true,
          },
        },
        delivery: {
          include: {
            address: true,
            confirmationImgs: true,
          },
        },
        coupon: true,
        refunds: true,
      },
    });
    if (!cart) {
      throw new NotFoundException(`No se encontró un carrito con ID ${cartId}`);
    }
    return cart;
  }

  async updateCartStatus(cartId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        payments: true,
        delivery: true,
        refunds: true,
        items: {
          include: {
            product: {
              select: { digital: true },
            },
          },
        },
      },
    });
    if (!cart) throw new NotFoundException('Cart not found');
    const isPaid = cart.payments.some((p) => p.status === 'COMPLETED');
    const isReview = cart.payments.some((p) => p.status === 'REVIEW');
    const isFailed = cart.payments.some((p) => p.status === 'FAILED');
    const isPendingPayment = cart.payments.some((p) => p.status === 'PENDING');

    const isDelivered = cart.delivery?.deliveryStatus === 'DELIVERED';
    const digitalDelivered = !!cart.delivery?.digitalUrl;
    const isRejected = cart.delivery?.deliveryStatus === 'REJECTED';

    const totalRefunded = cart.refunds.reduce((sum, r) => sum + r.amount, 0);
    const isTotalRefund = totalRefunded >= cart.total;

    const hasOnlyDigital = cart.items.every((cp) => cp.product.digital);
    const hasOnlyPhysical = cart.items.every((cp) => !cp.product.digital);
    const hasMixedProducts = !hasOnlyDigital && !hasOnlyPhysical;

    let newStatus = cart.status;

    if (isFailed && isRejected) {
      newStatus = 'CANCELLED';
    } else if (isPaid && isTotalRefund && isRejected) {
      newStatus = 'CANCELLED';
    } else if (
      (isPaid && hasOnlyPhysical && isDelivered) ||
      (isPaid && hasOnlyDigital && digitalDelivered) ||
      (isPaid && hasMixedProducts && isDelivered && digitalDelivered)
    ) {
      newStatus = 'COMPLETED';
    } else if (
      isPendingPayment ||
      isReview ||
      (isPaid && !isDelivered && !isRejected)
    ) {
      newStatus = 'PENDING';
    }
    if (newStatus !== cart.status) {
      await this.prisma.cart.update({
        where: { id: cartId },
        data: { status: newStatus },
      });
    }
  }

  async findCompletedDeliveredWithPaymentsNoRefunds() {
    return this.prisma.cart.findMany({
      where: {
        status: 'COMPLETED',
        refunds: {
          none: {},
        },
      },
      include: {
        user: true,
        items: {
          include: { product: true },
        },
        delivery: true,
        payments: true,
      },
    });
  }

  async getOrdersToSend() {
    try {
      const carts = await this.prisma.cart.findMany({
        where: {
          status: 'PENDING',
          payments: {
            some: {
              status: 'COMPLETED',
            },
          },
          delivery: {
            is: {
              deliveryStatus: 'ORDER_RECEIVED',
            },
          },
        },
        include: {
           user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
          items: {
            include: {
              product: {
                include: {
                  category: true,
                  productImages: true,
                },
              },
            },
          },
          payments: {
            include: {
              paymentParts: true,
            },
          },
          delivery: {
            include: {
              confirmationImgs: true,
              address: true,
            },
          },
        },
      });
      console.log(`[getAllCarts] Found ${carts.length} carts`);
      return carts;
    } catch (error) {
      console.error('[getAllCarts] Error fetching carts:', error);
      throw error;
    }
  }

  async getDigitalsToSend() {
    try {
      const carts = await this.prisma.cart.findMany({
        where: {
          status: 'PENDING',
          payments: {
            some: {
              status: 'COMPLETED',
            },
          },
          delivery: {
            is: {
              deliveryDigital: true,
              OR: [{ digitalUrl: null }, { digitalUrl: '' }],
            },
          },
          items: {
            some: {
              product: {
                digital: true,
              },
            },
          },
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  category: true,
                  productImages: true,
                },
              },
            },
          },
          payments: {
            include: {
              paymentParts: true,
            },
          },
          delivery: {
            include: {
              confirmationImgs: true,
              address: true,
            },
          },
        },
      });
      console.log(`[getAllCarts] Found ${carts.length} carts`);
      return carts;
    } catch (error) {
      console.error('[getAllCarts] Error fetching carts:', error);
      throw error;
    }
  }

async getCartsWithCustomDesigns() {
  try {
    const carts = await this.prisma.cart.findMany({
      where: {
        status: 'PENDING',
        payments: {
          some: {
            status: 'COMPLETED',
          },
        },
        items: {
          some: {
            customerDesign: {              
              isNot: null,
            },
          },
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
                productImages: true,
              },
            },
            customerDesign: {
              include: {
                bgColor: true,
                textColor: true,
                borderColor: true,
                textFont: true,
                designImage: true,
              },
            },
          },
        },
        payments: { include: { paymentParts: true } },
        delivery: { include: { address: true, confirmationImgs: true } },
      },
    });
    console.log(`[getCartsWithCustomDesigns] Found ${carts.length} carts`);
    return carts;
  } catch (error) {
    console.error('[getCartsWithCustomDesigns] Error fetching carts:', error);
    throw error;
  }
}



  async getAllCarts() {
    try {
      const carts = await this.prisma.cart.findMany({
        include: {
          user: true,
          items: {
            include: {
              product: {
                include: {
                  category: true,
                  productImages: true,
                },
              },
            },
          },
          payments: {
            include: {
              paymentParts: true,
            },
          },
          delivery: {
            include: {
              confirmationImgs: true,
              address: true,
            },
          },
          refunds: {
            include: {
              product: true,
              user: true,
            },
          },
        },
      });
      return carts;
    } catch (error) {
      throw error;
    }
  }
}
