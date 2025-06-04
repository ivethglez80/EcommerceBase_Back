import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PublicSubscribeDto } from './dto/public-subscribe.dto';

@Injectable()
export class PublicSubscriptionService {
  constructor(private prisma: PrismaService) {}

  async subscribe(dto: PublicSubscribeDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      return this.prisma.user.update({
        where: { email: dto.email },
        data: { receiveNews: true },
      });
    }

    return this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name || '',
        lastname: dto.lastname || '',
        password: '', 
        role: "USER",
        receiveNews: true,
      },
    });
  }
}
