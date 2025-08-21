import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ProvincesService } from './provinces.service';
import { CreateProvinceDto } from './dto/create-province.dto';
import { UpdateProvinceDto } from './dto/update-province.dto';

@ApiTags('provinces')
@Controller('provinces')
export class ProvincesController {
  constructor(private readonly provincesService: ProvincesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear provincia' })
  @ApiCreatedResponse({ description: 'Provincia creada' })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  create(@Body() dto: CreateProvinceDto) {
    return this.provincesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar provincias (paginado, búsqueda y orden)' })
  @ApiOkResponse({ description: 'Listado paginado' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'pageSize', required: false, example: 25 })
  @ApiQuery({ name: 'search', required: false, example: 'buenos' })
  @ApiQuery({ name: 'sort', required: false, enum: ['id', 'name', 'shippingCost'] })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'] })
  findAll(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: 'id' | 'name' | 'shippingCost',
    @Query('order') order?: 'asc' | 'desc',
  ) {
    return this.provincesService.findAll({
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
      search,
      sort,
      order,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener provincia por id' })
  @ApiOkResponse({ description: 'Provincia encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.provincesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar provincia' })
  @ApiOkResponse({ description: 'Provincia actualizada' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProvinceDto,
  ) {
    return this.provincesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar provincia' })
  @ApiOkResponse({ description: 'Provincia eliminada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.provincesService.remove(id);
  }
}
