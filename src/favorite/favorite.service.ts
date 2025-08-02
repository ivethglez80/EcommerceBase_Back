import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FavoriteService {
  constructor(private prisma: PrismaService) {}

  async addFavorite(userId: number, productId: number) {
    return this.prisma.favorite.create({
      data: { userId, productId },
    });
  }

  async removeFavorite(userId: number, productId: number) {
    return this.prisma.favorite.deleteMany({
      where: { userId, productId },
    });
  }

  async getFavorites(userId: number) {
    return this.prisma.favorite.findMany({
      where: { userId },
      select: {
        id: true,
        createdAt: true,
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            digital: true,
            price: true,
            active: true,
            digitalProductUrl : true,
            stock: true,
            height: true,
            width: true,
            depth: true,
            productWeight: true,
            categoryId: true,
            productImages: {
              select: {
                url: true,
                publicId: true,
                id: true,
                productId: true,
              },
            },
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async isFavorite(userId: number, productId: number) {
    const fav = await this.prisma.favorite.findFirst({
      where: { userId, productId },
    });
    return !!fav;
  }
}
