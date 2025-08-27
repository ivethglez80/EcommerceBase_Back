import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCDFontDto } from './dto/create-cdfont.dto';
import { UpdateCDFontDto } from './dto/update-cdfont.dto';

@Injectable()
export class CdfontService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCDFontDto) {
    return this.prisma.cDFont.create({ data: dto });
  }

  async findAll() {
    return this.prisma.cDFont.findMany();
  }

  async findOne(id: number) {
    const font = await this.prisma.cDFont.findUnique({ where: { id } });
    if (!font) throw new NotFoundException(`CDFont #${id} not found`);
    return font;
  }

  async update(id: number, dto: UpdateCDFontDto) {
    await this.findOne(id); 
    return this.prisma.cDFont.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id); 
    return this.prisma.cDFont.delete({ where: { id } });
  }
}
