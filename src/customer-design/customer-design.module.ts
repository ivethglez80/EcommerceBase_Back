import { Module } from '@nestjs/common';
import { CustomerDesignService } from './customer-design.service';
import { CustomerDesignController } from './customer-design.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [CustomerDesignController],
  providers: [CustomerDesignService, PrismaService],
  exports: [CustomerDesignService],
})
export class CustomerDesignModule {}
