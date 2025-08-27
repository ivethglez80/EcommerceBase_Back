import { Module } from '@nestjs/common';
import { CdcolorService } from './cdcolor.service';
import { CdcolorController } from './cdcolor.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [CdcolorController],
  providers: [CdcolorService, PrismaService],
})
export class CdcolorModule {}

