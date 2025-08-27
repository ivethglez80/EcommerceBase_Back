import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateCDDesignImageDto } from './dto/create-cddesignimage.dto';
import { UpdateCDDesignImageDto } from './dto/update-cddesignimage.dto';

@Injectable()
export class CddesignimageService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async create(dto: CreateCDDesignImageDto, file: Express.Multer.File) {
    if (!file) {
      throw new Error('File is required');
    }

    const { url, public_id } = await this.cloudinary.uploadFile(file.buffer, file.originalname, 'design-images');

    return this.prisma.cDDesignImage.create({
      data: {
        name: dto.name,
        design_url: url,
        cloudinaryId: public_id
      },
    });
  }

  async findAll() {
    return this.prisma.cDDesignImage.findMany();
  }

  async findOne(id: number) {
    const image = await this.prisma.cDDesignImage.findUnique({ where: { id } });
    if (!image) throw new NotFoundException(`CDDesignImage #${id} not found`);
    return image;
  }

  async update(id: number, dto: UpdateCDDesignImageDto, file?: Express.Multer.File) {
    await this.findOne(id);

    let updateData: any = { ...dto };

    if (file) {
      const { url } = await this.cloudinary.uploadFile(file.buffer, file.originalname, 'design-images');
      updateData.design_url = url;
    }

    return this.prisma.cDDesignImage.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: number) {
    const image = await this.findOne(id);
    await this.cloudinary.deleteFile(image.cloudinaryId, 'image');

    return this.prisma.cDDesignImage.delete({ where: { id } });
  }
}
