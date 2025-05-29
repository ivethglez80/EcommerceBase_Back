import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Express } from 'express';

@Injectable()
export class ProductImageService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

 async uploadMany(productId: number, files: Express.Multer.File[]) {
  const product = await this.prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new NotFoundException('Product not found');
  }

  const uploaded = await Promise.all(
    files.map(async (file) => {
      const { url, public_id } = await this.cloudinary.uploadFile(file.buffer, 'products/gallery');
      return this.prisma.productImage.create({
        data: {
          url,
          publicId: public_id,
          productId,
        },
      });
    }),
  );

  return uploaded;
}

  async remove(productId: number, imageId: number) {
  const image = await this.prisma.productImage.findUnique({
    where: { id: imageId },
  });

  if (!image || image.productId !== productId) {
    throw new NotFoundException('Image not found or does not belong to this product');
  }

  await this.cloudinary.deleteFile(image.publicId); 

  await this.prisma.productImage.delete({ where: { id: imageId } });

  return { message: 'Image deleted successfully' };
}

}
