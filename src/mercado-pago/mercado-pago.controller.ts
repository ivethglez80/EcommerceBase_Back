import {
  Body,
  Controller,
  Post,
  Get,
  UseGuards,
  Request,
  HttpCode,
  BadRequestException,
  Param,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MercadoPagoService } from './mercado-pago.service';
import { PrismaService } from '../prisma/prisma.service';
import { Request as ExpressRequest } from 'express';
import { Response } from 'express';
import { CreatePreferenceDto } from './dto/create-mp-payment.dto';

interface AuthenticatedRequest extends ExpressRequest {
  user: { userId: number };
}

@ApiTags('mercado-pago')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('mercado-pago')
export class MercadoPagoController {
  constructor(
    private readonly mpService: MercadoPagoService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('create')
  @ApiOperation({ summary: 'Crear preferencia de pago con Mercado Pago' })
  async createPreference(
    @Request() req: AuthenticatedRequest,
    @Body() body: CreatePreferenceDto,
  ) {
    const userId = req.user.userId;
    const cart = await this.prisma.cart.findUnique({
      where: { id: body.cartId },
      include: {
        items: { include: { product: true } },
        coupon: true,
      },
    });
    if (!cart || cart.userId !== userId) {
      throw new BadRequestException('Carrito no encontrado o no autorizado');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }
    const preference = await this.mpService.createPreference(
      cart,
      user,
    );
    return {
      init_point: preference.init_point,
      preference_id: preference.id,
    };
  }



  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Webhook para recibir notificaciones de Mercado Pago',
  })
  async handleWebhook(@Body() body: any) {
    const mpPaymentId = body?.data?.id || body?.id;
    if (!mpPaymentId) return;

    const paymentInfo = await this.mpService.getPaymentDetails(
      mpPaymentId.toString(),
    );
    if (!paymentInfo?.id || !paymentInfo.transaction_amount || !paymentInfo.external_reference) return;
    
    const cartId = parseInt(paymentInfo.external_reference, 10);
  const cart = await this.prisma.cart.findUnique({ where: { id: cartId } });
  if (!cart) return;

   await this.prisma.payment.create({
    data: {
      cartId: cart.id,
      userId: cart.userId,
      amount: paymentInfo.transaction_amount,
      status: paymentInfo.status === 'approved' ? 'COMPLETED' : 'FAILED',
      paymentParts: {
        create: {
          method: 'MERCADO_PAGO',
          amount: paymentInfo.transaction_amount,
          transactionId: paymentInfo.id.toString(),
        },
      },
    },
  });
  }

  @Get('by-transaction/:mpPaymentId')
  @ApiOperation({ summary: 'Obtener pago local usando ID de Mercado Pago' })
  async getPaymentByMpId(@Param('mpPaymentId') mpId: string) {
    const mpData = await this.mpService.getPaymentDetails(mpId);
    if (!mpData.external_reference) {
      throw new BadRequestException('external_reference no encontrado');
    }
    const internalId = parseInt(mpData.external_reference, 10);

    const payment = await this.prisma.payment.findUnique({
      where: { id: internalId },
      include: {
        paymentParts: true,
        cart: {
          include: { items: { include: { product: true } } },
        },
        user: true,
      },
    });

    return payment;
  }

  @Get('update-from-transaction/:id')
  @ApiOperation({
    summary: 'Actualiza y retorna el estado de un pago desde MP',
  })
  async getByTransaction(@Param('id') mpId: string) {
    return this.mpService.updatePaymentFromMP(mpId);
  }

  @Get('checkout/success')
  @HttpCode(302)
  redirectSuccess(@Res() res: Response) {
    res.redirect('http://localhost:3000/checkout/success?${query}');
  }

  @Get('checkout/failure')
  @HttpCode(302)
  redirectFailure(@Res() res: Response) {
    res.redirect('http://localhost:3000/checkout/failure?${query}');
  }

  @Get('checkout/pending')
  @HttpCode(302)
  redirectPending(@Res() res: Response) {
    res.redirect('http://localhost:3000/checkout/pending?${query}');
  }
}
