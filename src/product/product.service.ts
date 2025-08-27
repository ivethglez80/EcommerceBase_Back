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
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductService {
  constructor(
    private prisma: PrismaService,
    private cloudinaryService: CloudinaryService,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        digital: dto.digital,
        price: dto.price,
        height: dto.height,
        width: dto.width,
        depth: dto.depth,
        weight: dto.weight,
        categoryId: dto.categoryId,
        digitalProductUrl : dto.digitalProductUrl  ?? null,
        stock: dto.stock ?? 1,
        eventId: dto.eventId ?? null,
        themeId: dto.themeId ?? null,
      },
      include: {
        event: true,
        theme: true,
      },
    });
    return product;
  }

  async findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({
      include: {
        category: true,
        productImages: true,
        event: true,
        theme: true,
      },
    });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        productImages: true,
        event: true,
        theme: true,
      },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async findOneWithDesigns(id: number) {
  const product = await this.prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      productImages: true,
      event: true,
      theme: true,
      customerDesigns: {
        include: {
          bgColor: true,
          textColor: true,
          borderColor: true,
          textFont: true,
          designImage: true,
        },
      },
    },
  });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  return product;
}


  async update(
    id: number,
    dto: UpdateProductDto,
    file?: Express.Multer.File,
  ): Promise<Product> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }
    let updatedPreviewUrl = existing.digitalProductUrl ;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadFile(
        file.buffer,
        'products',
      );
      updatedPreviewUrl = uploadResult.url;
    }
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        digitalProductUrl : updatedPreviewUrl,
      },
    });
  }

  async remove(id: number): Promise<void> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { productImages: true },
    });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }
    for (const image of existing.productImages) {
      await this.cloudinaryService.deleteFile(image.publicId);
    }
    await this.prisma.productImage.deleteMany({
      where: { productId: id },
    });
    await this.prisma.product.delete({ where: { id } });
  }

  async getAllProductsWithFavoriteFlag(userId: number) {
    const [products, favorites] = await Promise.all([
      this.prisma.product.findMany(),
      this.prisma.favorite.findMany({ where: { userId } }),
    ]);

    const favoriteIds = new Set(favorites.map((f) => f.productId));

    return products.map((product) => ({
      ...product,
      isFavorite: favoriteIds.has(product.id),
    }));
  }

  async findFiltered(params: {
  categoryId?: number;
  eventId?: number;
  themeId?: number;
  digital?: boolean;
  search?: string;
}) {
  console.log('🔍 Filtros aplicados en el servicio:', params);

  const { categoryId, eventId, themeId, digital, search } = params;

  const where: Prisma.ProductWhereInput = {
    ...(categoryId && { categoryId }),
    ...(eventId && { eventId }),
    ...(themeId && { themeId }),
    ...(digital !== undefined && { digital }),
    ...(search && {
      name: {
      contains: search,
      
    },
    }),
  };
  return this.prisma.product.findMany({
    where,
    include: {
      category: true,
      productImages: true,
      event: true,
      theme: true,
    },
  });
}

async toggleActive(id: number): Promise<Product> {
  const product = await this.prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new NotFoundException('Product not found');
  }

  return this.prisma.product.update({
    where: { id },
    data: {
      active: !product.active,
    },
  });
}


}
