import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateAddressDto, requesterId: number, role: string) {
    if (role !== 'ADMIN' && dto.userId !== requesterId) {
      throw new ForbiddenException();
    }
    return this.prisma.address.create({ data: dto });
  }

  findAllByUser(userId: number) {
    return this.prisma.address.findMany({ where: { userId } });
  }

  findOne(id: number) {
    return this.prisma.address.findUnique({ where: { id } });
  }

  update(id: number, dto: UpdateAddressDto, requesterId: number, role: string) {
    return this.prisma.address.update({
      where: { id },
      data: dto,
    });
  }

  remove(id: number, requesterId: number, role: string) {
    return this.prisma.address.delete({ where: { id } });
  }
}