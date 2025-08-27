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
  UsePipes,
  ValidationPipe,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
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
  create(@Body() dto: CreateProductDto, @Request() req) {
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

  @Get('filter')
  async getFiltered(@Query() query: FilterProductDto) {
    console.log('📦 Query recibida (validada):', query);
    return this.productService.findFiltered({
      categoryId: query.categoryId ? Number(query.categoryId) : undefined,
      eventId: query.eventId ? Number(query.eventId) : undefined,
      themeId: query.themeId ? Number(query.themeId) : undefined,
      digital:
        query.digital && query.digital !== 'all'
          ? query.digital === 'true'
          : undefined,
      search:
        query.search && query.search.trim() !== '' && query.search !== 'all'
          ? query.search.trim()
          : undefined,
    });
  }

  @Get('with-favorites')
  async getProductsWithFavoriteFlag(@Request() req) {
    const userId = req.user.id;
    return this.productService.getAllProductsWithFavoriteFlag(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID (public)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Get(':id/designs')
  async findOneWithDesigns(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productService.findOneWithDesigns(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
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

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle active state of a product (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  toggleActive(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can toggle active state');
    }
    return this.productService.toggleActive(id);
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
}
