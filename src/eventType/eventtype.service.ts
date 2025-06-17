import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventTypeDto } from './dto/create-eventtype.dto';
import { UpdateEventTypeDto } from './dto/update-eventtype.dto';

@Injectable()
export class EventTypeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEventTypeDto) {
    return this.prisma.eventType.create({ data: dto });
  }

  async findAll() {
    return this.prisma.eventType.findMany();
  }

  async findOne(id: number) {
    const eventType = await this.prisma.eventType.findUnique({
      where: { id },
    });
    if (!eventType) throw new NotFoundException('Event type not found');
    return eventType;
  }

  async update(id: number, dto: UpdateEventTypeDto) {
    const existing = await this.findOne(id);
    return this.prisma.eventType.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.eventType.delete({ where: { id } });
  }
}
