import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDesignDto, BorderStyle } from './dto/create-customer-design.dto';
import { UpdateCustomerDesignDto } from './dto/update-customer-design.dto';

@Injectable()
export class CustomerDesignService {
  constructor(private readonly prisma: PrismaService) {}

  private defaultInclude() {
    return {
      bgColor: true,
      textColor: true,
      borderColor: true,
      textFont: true,                  
      designImage: true,         
    };
  }

  async create(dto: CreateCustomerDesignDto, cartProductId:number) {    
    return this.prisma.customerDesign.create({
      data: {
        text: dto.text,
        bgColorId: dto.bgColorId,
        textColorId: dto.textColorId,
        textFontId: dto.textFontId,  
        textFontSize: dto.textFontSize ?? 16,      
        borderStyle: dto.borderStyle as BorderStyle,
        borderColorId: dto.borderColorId,   
        imageId: dto.imageId ?? null,
        cartProductId,
      },
      include: this.defaultInclude(),
    });
  }

  async findAll() {
    return this.prisma.customerDesign.findMany({
      include: this.defaultInclude(),
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const found = await this.prisma.customerDesign.findUnique({
      where: { id },
      include: this.defaultInclude(),
    });
    if (!found) throw new NotFoundException(`CustomerDesign #${id} not found`);
    return found;
  }

  async update(id: number, dto: UpdateCustomerDesignDto) {
    await this.ensureExists(id);
    return this.prisma.customerDesign.update({
      where: { id },
      data: {
        text: dto.text,
        bgColorId: dto.bgColorId,
        textColorId: dto.textColorId,
        textFontId: dto.textFontId,
        textFontSize: dto.textFontSize ?? 16,
        borderStyle: dto.borderStyle,
        borderColorId: dto.borderColorId,        
        imageId: dto.imageId ?? undefined,        
      },
      include: this.defaultInclude(),
    });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    return this.prisma.customerDesign.delete({ where: { id } });
  }

  private async ensureExists(id: number) {
    const exists = await this.prisma.customerDesign.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException(`CustomerDesign #${id} not found`);
  }
}
