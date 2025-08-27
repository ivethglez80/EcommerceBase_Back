import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCDColorDto } from './dto/create-cdcolor.dto';
import { UpdateCDColorDto } from './dto/update-cdcolor.dto';

@Injectable()
export class CdcolorService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCDColorDto) {
    return this.prisma.cDColor.create({ data: dto });
  }

  async findAll() {
    return this.prisma.cDColor.findMany();
  }

  async findOne(id: number) {
    const color = await this.prisma.cDColor.findUnique({ where: { id } });
    if (!color) throw new NotFoundException(`CDColor #${id} not found`);
    return color;
  }

  async update(id: number, dto: UpdateCDColorDto) {
    await this.findOne(id); 
    return this.prisma.cDColor.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id); 
    return this.prisma.cDColor.delete({ where: { id } });
  }
}
