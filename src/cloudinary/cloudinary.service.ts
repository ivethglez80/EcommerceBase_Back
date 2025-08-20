import { Injectable, Logger } from '@nestjs/common';
import {
  v2 as cloudinary,
  UploadApiOptions,
  UploadApiResponse,
  UploadApiErrorResponse,
} from 'cloudinary';
import { Readable } from 'stream';
import { fileTypeFromBuffer } from 'file-type';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  async uploadFile(
    buffer: Buffer,
    originalName: string,
    folder = 'uploads',
  ): Promise<{ url: string; public_id: string }> {
    const fileType = await fileTypeFromBuffer(buffer);

    if (
      !fileType ||
      !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(fileType.mime)
    ) {
      this.logger.warn(`Tipo de archivo no permitido: ${fileType?.mime}`);
      throw new Error(`Unsupported file type: ${fileType?.mime}`);
    }

    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const uniqueSuffix = Date.now();
    const publicId = `${nameWithoutExt}-${uniqueSuffix}`;

    const options: UploadApiOptions = {
      folder,
      public_id: publicId,
      resource_type: fileType.mime === 'application/pdf' ? 'raw' : 'auto',
    };

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        options,
        (err: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
          if (err) {
            this.logger.error('Error uploading to Cloudinary', err);
            return reject(new Error(err.message));
          }
          if (!result) {
            return reject(new Error('No result returned from Cloudinary'));
          }

          resolve({
            url: result.secure_url,
            public_id: result.public_id,
          });
        },
      );

      const readable = new Readable();
      readable.push(buffer);
      readable.push(null);
      readable.pipe(uploadStream);
    });
  }

  async deleteFile(
    publicId: string,
    resourceType: 'image' | 'raw' | 'video' = 'image',
  ): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
      this.logger.log(`Archivo eliminado: ${publicId}`);
    } catch (error) {
      this.logger.error('Error deleting file from Cloudinary', error);
      throw error;
    }
  }
}
