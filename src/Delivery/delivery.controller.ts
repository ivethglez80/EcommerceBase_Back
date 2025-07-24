import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryDto } from './dto/update-delivery.dto';
import { AssignAddressDto } from './dto/assign-address.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('delivery')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post()
  @Roles(Role.ADMIN, Role.CUSTOMER)
  create(@Body() dto: CreateDeliveryDto, @Request() req) {
    return this.deliveryService.create(dto, req.user.userId, req.user.role);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.deliveryService.findAll();
  }

  @Get('cart/:cartId')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  findByCart(@Param('cartId', ParseIntPipe) cartId: number) {
    return this.deliveryService.findByCartId(cartId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeliveryDto,
  ) {
    return this.deliveryService.update(id, dto);
  }

  @Patch(':id/assign-address')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  assignAddressToDelivery(
    @Param('id', ParseIntPipe) deliveryId: number,
    @Body() dto: AssignAddressDto,
    @Request() req,
  ) {
    return this.deliveryService.assignAddress(
      deliveryId,
      dto.addressId,
      req.user.userId,
      req.user.role,
    );
  }

  @Patch(':id/mark-digital')
  @Roles(Role.ADMIN)
  markAsDigital(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryService.markAsDigital(id);
  }

  @Patch(':id/set-digital-url')
  @Roles(Role.ADMIN)
  setDigitalUrl(
    @Param('id', ParseIntPipe) id: number,
    @Body('url') url: string,
  ) {
    return this.deliveryService.setDigitalUrl(id, url);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryService.remove(id);
  }
}
