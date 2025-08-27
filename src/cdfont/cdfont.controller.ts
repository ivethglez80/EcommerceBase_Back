import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { CdfontService } from './cdfont.service';
import { CreateCDFontDto } from './dto/create-cdfont.dto';
import { UpdateCDFontDto } from './dto/update-cdfont.dto';

@ApiTags('CDFont')
@Controller('cdfont')
export class CdfontController {
  constructor(private readonly cdfontService: CdfontService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva fuente' })
  @ApiResponse({ status: 201, description: 'Fuente creada exitosamente' })
  create(@Body() dto: CreateCDFontDto) {
    return this.cdfontService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las fuentes' })
  findAll() {
    return this.cdfontService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una fuente por ID' })
  findOne(@Param('id') id: string) {
    return this.cdfontService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una fuente existente' })
  update(@Param('id') id: string, @Body() dto: UpdateCDFontDto) {
    return this.cdfontService.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una fuente' })
  remove(@Param('id') id: string) {
    return this.cdfontService.remove(+id);
  }
}
