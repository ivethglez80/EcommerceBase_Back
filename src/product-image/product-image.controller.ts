import {
  Controller,
  Post,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  ParseIntPipe,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { ProductImageService } from './product-image.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('product-images')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('product-images/:id/images')
export class ProductImageController {
  constructor(private readonly service: ProductImageService) {}

  @Post()
  @ApiOperation({ summary: 'Upload one or more product images (admin only)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files'))
  uploadMany(
    @Param('id', ParseIntPipe) productId: number,
    @UploadedFiles() files: Express.Multer.File[],
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can upload images');
    }
    return this.service.uploadMany(productId, files);
  }

  @Delete(':imageId')
@ApiOperation({ summary: 'Delete a product image (admin only)' })
remove(
  @Param('id', ParseIntPipe) productId: number,
  @Param('imageId', ParseIntPipe) imageId: number,
  @Request() req,
) {
  if (req.user.role !== 'ADMIN') {
    throw new ForbiddenException('Only admins can delete images');
  }
  return this.service.remove(productId, imageId);
}

}
