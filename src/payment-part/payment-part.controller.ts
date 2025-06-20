import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { PaymentPartService } from './payment-part.service';
import { CreatePaymentPartDto, UpdatePaymentPartDto } from './dto/payment-part.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('payment-parts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payment-parts')
export class PaymentPartController {
  constructor(
    private readonly service: PaymentPartService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment part' })
  create(@Body() dto: CreatePaymentPartDto) {
    return this.service.create(dto);
  }

  @Post('upload-proof')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Subir comprobante de pago y crear PaymentPart' })
  async uploadProof(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: {
      paymentId: number;
      method: string;
      amount: number;
    },
    @Request() req,
  ) {
    if (!file) throw new Error('No se subió ningún archivo');
    const { url } = await this.cloudinaryService.uploadFile(file.buffer, 'payment_proofs');
    const newPaymentPart = await this.service.create({
      paymentId: Number(body.paymentId),
      method: body.method,
      amount: Number(body.amount),
      proofUrl: url,
    });
    return newPaymentPart;
  }


  @Get()
  @ApiOperation({ summary: 'Get all payment parts' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one payment part by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment part' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentPartDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a payment part' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }


}