import { Module } from '@nestjs/common';
import { CddesignimageService } from './cddesignimage.service';
import { CddesignimageController } from './cddesignimage.controller';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [CloudinaryModule],
  controllers: [CddesignimageController],
  providers: [CddesignimageService, PrismaService],
})
export class CddesignimageModule {}
