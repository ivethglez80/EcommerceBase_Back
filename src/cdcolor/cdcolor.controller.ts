import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { CdcolorService } from './cdcolor.service';
import { CreateCDColorDto } from './dto/create-cdcolor.dto';
import { UpdateCDColorDto } from './dto/update-cdcolor.dto';

@ApiTags('CDColor')
@Controller('cdcolor')
export class CdcolorController {
  constructor(private readonly cdcolorService: CdcolorService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo color' })
  @ApiResponse({ status: 201, description: 'Color creado exitosamente' })
  create(@Body() dto: CreateCDColorDto) {
    return this.cdcolorService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los colores' })
  findAll() {
    return this.cdcolorService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un color por ID' })
  findOne(@Param('id') id: string) {
    return this.cdcolorService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un color existente' })
  update(@Param('id') id: string, @Body() dto: UpdateCDColorDto) {
    return this.cdcolorService.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un color' })
  remove(@Param('id') id: string) {
    return this.cdcolorService.remove(+id);
  }
}
