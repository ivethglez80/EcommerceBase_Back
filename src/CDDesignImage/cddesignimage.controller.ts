import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiBody, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CddesignimageService } from './cddesignimage.service';
import { CreateCDDesignImageDto } from './dto/create-cddesignimage.dto';
import { UpdateCDDesignImageDto } from './dto/update-cddesignimage.dto';

@ApiTags('CDDesignImage')
@Controller('cddesignimage')
export class CddesignimageController {
  constructor(private readonly service: CddesignimageService) {}

  @Post()
  @ApiOperation({ summary: 'Subir una nueva imagen de diseño a Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Gatito' },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  create(@Body() dto: CreateCDDesignImageDto, @UploadedFile() file: Express.Multer.File) {
    return this.service.create(dto, file);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las imágenes de diseño' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una imagen de diseño por ID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar nombre o imagen de diseño' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Autito' },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  update(@Param('id') id: string, @Body() dto: UpdateCDDesignImageDto, @UploadedFile() file?: Express.Multer.File) {
    return this.service.update(+id, dto, file);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una imagen de diseño' })
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
