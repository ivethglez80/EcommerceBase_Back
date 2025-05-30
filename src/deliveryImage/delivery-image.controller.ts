import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { DeliveryImageService } from './delivery-image.service';
import { CreateDeliveryImageDto } from './dto/create-delivery-image.dto';
import { UpdateDeliveryImageDto } from './dto/update-delivery-image.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('delivery-images')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('delivery-images')
export class DeliveryImageController {
  constructor(private readonly deliveryImageService: DeliveryImageService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateDeliveryImageDto) {
    return this.deliveryImageService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.deliveryImageService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryImageService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDeliveryImageDto) {
    return this.deliveryImageService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryImageService.remove(id);
  }
}