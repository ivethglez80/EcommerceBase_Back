import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('addresses')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  @Roles(Role.ADMIN, Role.CUSTOMER)
  create(@Body() dto: CreateAddressDto, @Request() req) {
    return this.addressService.create(dto, req.user.id, req.user.role);
  }

  @Get()
  @Roles(Role.ADMIN, Role.CUSTOMER)
  findAll(@Request() req) {
    return this.addressService.findAllByUser(req.user.id);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.addressService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
    @Request() req,
  ) {
    return this.addressService.update(id, dto, req.user.id, req.user.role);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.addressService.remove(id, req.user.id, req.user.role);
  }

  @Get('user/:userId')
  @Roles(Role.ADMIN)
  findAllByUserId(@Param('userId', ParseIntPipe) userId: number) {
    return this.addressService.findAllByUser(userId);
  }
}
