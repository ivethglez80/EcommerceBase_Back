import { Module } from '@nestjs/common';
import { CdfontService } from './cdfont.service';
import { CdfontController } from './cdfont.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [CdfontController],
  providers: [CdfontService, PrismaService],
})
export class CdfontModule {}
