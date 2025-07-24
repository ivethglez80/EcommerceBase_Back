import { Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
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
    });
  }

  async uploadFile(
    buffer: Buffer,
    originalName: string, 
    folder = 'uploads',
  ): Promise<{ url: string; public_id: string }> {
    const type = await fileTypeFromBuffer(buffer);
    const mime = type?.mime || 'application/octet-stream';

    const isImage = mime.startsWith('image/');
    const extension = type?.ext || originalName.split('.').pop();
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');

    const public_id = `${folder}/${nameWithoutExt}.${extension}`;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error || !result)
            return reject(
              error || new Error('No result returned from Cloudinary'),
            );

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


  async deleteFile(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }
}
