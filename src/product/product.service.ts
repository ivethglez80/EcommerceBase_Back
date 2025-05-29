
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Product } from '@prisma/client';
import { Express } from 'express';

@Injectable()
export class ProductService {
  constructor(
    private prisma: PrismaService,
    private cloudinaryService: CloudinaryService,
  ) {}

  async create(dto: CreateProductDto, file?: Express.Multer.File): Promise<Product> {
    let previewUrl: string | undefined = undefined;
    if (file) {
      previewUrl = await this.cloudinaryService.uploadFile(file.buffer, 'products');
    }
    const product = await this.prisma.product.create({
      data: {
        ...dto,
        urlPreview: previewUrl,
      },
    });
    return product;
  }

  async findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({
      include: {
        category: true,
        productImages: true,
      },
    });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        productImages: true,
      },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: number, dto: UpdateProductDto, file?: Express.Multer.File): Promise<Product> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }
    let updatedPreviewUrl = existing.urlPreview;
    if (file) {
      updatedPreviewUrl = await this.cloudinaryService.uploadFile(file.buffer, 'products');
    }
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        urlPreview: updatedPreviewUrl,
      },
    });
  }

  async remove(id: number): Promise<void> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }
    await this.prisma.product.delete({ where: { id } });
  }
}
