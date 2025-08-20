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
  if (!files || files.length === 0) {
    throw new Error('No files provided for upload');
  }

  const product = await this.prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  const uploaded = await Promise.all(
    files.map(async (file) => {
      try {
        const { url, public_id } = await this.cloudinary.uploadFile(
          file.buffer,
          file.originalname, 
          'products/gallery',
        );
        return await this.prisma.productImage.create({
          data: {
            url,
            publicId: public_id,
            productId,
          },
        });
      } catch (error) {
        console.error(`Error uploading file ${file.originalname}:`, error);
        return null;
      }
    }),
  );
  return uploaded.filter((img) => img !== null);
}


  async remove(productId: number, imageId: number) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image || image.productId !== productId) {
      throw new NotFoundException(
        'Image not found or does not belong to this product',
      );
    }

    await this.cloudinary.deleteFile(image.publicId);

    await this.prisma.productImage.delete({ where: { id: imageId } });

    return { message: 'Image deleted successfully' };
  }
}
