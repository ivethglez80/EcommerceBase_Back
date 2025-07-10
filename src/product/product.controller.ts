
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  ParseIntPipe,
  Request,
  ForbiddenException,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Express } from 'express';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

@Post()
@ApiOperation({ summary: 'Create a new product (admin only)' })
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
create(
  @Body() dto: CreateProductDto,
  @Request() req,
) {
  if (req.user.role !== 'ADMIN') {
    throw new ForbiddenException('Only admins can create products');
  }
  return this.productService.create(dto);
}


  @Get()
  @ApiOperation({ summary: 'Get all products (public)' })
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID (public)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update products');
    }
    return this.productService.update(id, dto, file);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete products');
    }
    return this.productService.remove(id);
  }

   @Get('with-favorites')
  async getProductsWithFavoriteFlag(@Request() req) {
    const userId = req.user.id;
    return this.productService.getAllProductsWithFavoriteFlag(userId);
  }

  @Get('filter')
getFiltered(
  @Query('categoryId') categoryId: string,
  @Query('digital') digital: string,
  @Query('search') search: string,
  @Query('eventId') eventId: string,
  @Query('themeId') themeId: string,
) {
  return this.productService.findFiltered({
    categoryId: categoryId ? parseInt(categoryId) : undefined,
    digital: digital !== undefined ? digital === 'true' : undefined,
    search,
    eventId: eventId ? parseInt(eventId) : undefined,
    themeId: themeId ? parseInt(themeId) : undefined,
  });
}

}
