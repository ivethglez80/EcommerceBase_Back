import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getStore() {
    const store = await this.prisma.store.findFirst();
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async updateStore(id: number, data: UpdateStoreDto) {
    return this.prisma.store.update({
      where: { id },
      data,
    });
  }
}
