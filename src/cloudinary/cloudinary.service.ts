import { Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary, UploadApiOptions, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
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
      secure: true
    });
  }

  async uploadFile(
    buffer: Buffer,
    originalName: string, 
    folder = 'uploads',
  ): Promise<{ url: string; public_id: string }> {
    try {
      const type = await fileTypeFromBuffer(buffer);
      const mime = type?.mime || 'application/octet-stream';

      let resourceType: 'auto' | 'image' | 'raw' | 'video' = 'auto';
      if (mime.startsWith('image/')) {
        resourceType = 'image';
      } else if (mime === 'application/pdf') {
        resourceType = 'raw';
      }

      const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
      const options: UploadApiOptions = {
        folder,
        public_id: nameWithoutExt,
        resource_type: resourceType,
        ...(mime === 'application/pdf' && { 
          format: 'jpg',
          pages: true,
          resource_type: 'image'
        }),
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
          }
        );

        const readable = new Readable();
        readable.push(buffer);
        readable.push(null);
        readable.pipe(uploadStream);
      });
    } catch (error) {
      this.logger.error('Error processing file upload', error);
      throw error;
    }
  }

  async deleteFile(publicId: string, resourceType: 'image' | 'raw' | 'video' = 'image'): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType
      });
    } catch (error) {
      this.logger.error('Error deleting file from Cloudinary', error);
      throw error;
    }
  }
}