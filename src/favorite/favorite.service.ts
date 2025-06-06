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
          price: true,
          digital: true,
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
