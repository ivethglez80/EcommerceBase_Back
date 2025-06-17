
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@Injectable()
export class ThemeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateThemeDto) {
    return this.prisma.theme.create({ data: dto });
  }

  async findAll() {
    return this.prisma.theme.findMany();
  }

  async findOne(id: number) {
    const theme = await this.prisma.theme.findUnique({ where: { id } });
    if (!theme) throw new NotFoundException('Theme not found');
    return theme;
  }

  async update(id: number, dto: UpdateThemeDto) {
    await this.findOne(id);
    return this.prisma.theme.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.theme.delete({ where: { id } });
  }
}