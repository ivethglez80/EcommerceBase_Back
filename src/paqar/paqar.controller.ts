// src/paqar/paq-ar.controller.ts

import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PaqArService } from './paqar.service';
import { PaqArCreateOrderDto } from './dto/create-paqar-order.dto';
import { PaqArLabelRequestDto } from './dto/label-request.dto';
import { PaqArTrackingRequestDto } from './dto/tracking-request.dto';
import { PaqArRateRequestDto } from './dto/quote-request.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { PrismaService } from 'src/prisma/prisma.service';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from '@prisma/client';
import { Delivery_method, DeliveryStatus } from '@prisma/client';

@ApiTags('paq-ar')
@ApiBearerAuth()
@Controller('paq-ar')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaqArController {
  constructor(
    private readonly paqArService: PaqArService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('create-order')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Crear un nuevo envío en Paq.ar' })
  @ApiBody({ type: PaqArCreateOrderDto })
  @ApiResponse({ status: 201, description: 'Envío creado con éxito' })
  async createOrder(@Body() dto: PaqArCreateOrderDto) {
    return this.paqArService.createOrder(dto);
  }

  @Post('get-label')
  @ApiOperation({ summary: 'Obtener etiqueta PDF/Base64 del envío' })
  @ApiBody({ type: PaqArLabelRequestDto })
  @ApiResponse({ status: 200, description: 'Etiqueta obtenida con éxito' })
  async getLabel(@Body() dto: PaqArLabelRequestDto) {
    return this.paqArService.getLabel(dto);
  }

  @Post('track-order')
  @ApiOperation({ summary: 'Consultar el estado de un envío' })
  @ApiBody({ type: PaqArTrackingRequestDto })
  @ApiResponse({ status: 200, description: 'Tracking obtenido con éxito' })
  async trackOrder(@Body() dto: PaqArTrackingRequestDto) {
    return this.paqArService.trackOrder(dto);
  }

 @Post('rates')
@ApiOperation({ summary: 'Obtener cotización de envíos (tarifas)' })
@ApiBody({ type: PaqArRateRequestDto })
@ApiResponse({ status: 200, description: 'Cotización obtenida con éxito' })
async getRates(@Body() dto: PaqArRateRequestDto) {
  return this.paqArService.getRates(dto);
}

  @Get('pending')
  @ApiOperation({
    summary: 'Obtener carritos con envío PaqAr pendientes de despacho',
  })
  async getPendingPaqArDeliveries() {
    return this.prisma.cart.findMany({
      where: {
        status: 'COMPLETED',
        payments: {
          some: {
            status: 'COMPLETED',
          },
        },
        delivery: {
          method: Delivery_method.PAQAR,
          deliveryStatus: DeliveryStatus.ORDER_RECEIVED,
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
        delivery: true,
        user: true,
      },
    });
  }
}
