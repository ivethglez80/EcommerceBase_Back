
import { Module } from '@nestjs/common';
import { EventTypeService } from './eventtype.service';
import { EventTypeController } from './eventtype.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [PrismaModule, CloudinaryModule],
  controllers: [EventTypeController],
  providers: [EventTypeService],
})
export class EventTypeModule {}
