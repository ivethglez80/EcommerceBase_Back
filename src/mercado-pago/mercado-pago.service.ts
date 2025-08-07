import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payment, Preference } from 'mercadopago';
import { Product, CartProduct, Coupon, Cart, User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MercadoPagoService {
  private readonly preferencesClient: Preference;
  private readonly paymentClient: Payment;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const accessToken = this.config.get<string>('MP_ACCESS_TOKEN')!;
    this.preferencesClient = new Preference({ accessToken });
    this.paymentClient = new Payment({ accessToken });
  }

  async createPreference(
    cart: Cart & {
      items: (CartProduct & { product: Product })[];
      coupon?: Coupon | null;
    },
    user: User,
    paymentId: number,
  ) {
    const items = cart.items.map((item) => ({
      id: item.product.id.toString(),
      title: item.product.name,
      quantity: item.quantity,
      unit_price: item.product.price,
      currency_id: 'ARS',
    }));

    const discount = cart.coupon?.amount || 0;
    if (discount > 0) {
      items.push({
        id: 'discount',
        title: 'Descuento aplicado',
        quantity: 1,
        unit_price: -discount,
        currency_id: 'ARS',
      });
    }

    const preference = await this.preferencesClient.create({
      body: {
        items,
        payer: {
          email: user.email,
        },
        back_urls: {
          success: this.config.get<string>('MP_SUCCESS_URL'),
          failure: this.config.get<string>('MP_FAILURE_URL'),
          pending: this.config.get<string>('MP_PENDING_URL'),
        },
        auto_return: 'approved',
        notification_url: this.config.get<string>('MP_WEBHOOK_URL'),
        external_reference: paymentId.toString(),
      },
    });
    console.log('Preference creada:', preference.api_response);

    return preference;
  }

  

  async getPaymentDetails(mpPaymentId: string) {
    const payment = await this.paymentClient.get({ id: mpPaymentId });
    return payment;
  }

  
async updatePaymentFromMP(mpPaymentId: string) {
  const mpData = await this.getPaymentDetails(mpPaymentId);
  const paymentId = Number(mpData.external_reference);
  const payment = await this.prisma.payment.findUnique({
    where: { id: paymentId },
    include: { paymentParts: true },
  });
  if (!payment) throw new NotFoundException('Pago no encontrado');
  
  if (payment.status === 'COMPLETED') return payment;

  
  const updated = await this.prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: 'COMPLETED',
      paymentParts: {
        upsert: {
          where: {
            id: payment.paymentParts[0]?.id || 0, 
          },
          update: {
            method: 'MERCADO_PAGO',
            transactionId: mpPaymentId,
          },
          create: {
            method: 'MERCADO_PAGO',
            amount: payment.amount,
            transactionId: mpPaymentId,
          },
        },
      },
    },
    include: {
      user: true,
    },
  });

  return updated;
}

}
