import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CustomerDesignService } from './customer-design.service';
import { CreateCustomerDesignDto } from './dto/create-customer-design.dto';
import { UpdateCustomerDesignDto } from './dto/update-customer-design.dto';

@ApiTags('CustomerDesign')
@Controller('customer-design')
export class CustomerDesignController {
  constructor(private readonly service: CustomerDesignService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un diseño personalizado' })
  @ApiResponse({ status: 201, description: 'Diseño creado' })
  create(@Body() dto: CreateCustomerDesignDto & { cartProductId: number }) {
    const { cartProductId, ...designData } = dto;
    return this.service.create(designData, cartProductId);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los diseños personalizados' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un diseño por ID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un diseño personalizado' })
  update(@Param('id') id: string, @Body() dto: UpdateCustomerDesignDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un diseño personalizado' })
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
