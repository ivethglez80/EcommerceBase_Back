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
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { PaymentPartService } from './payment-part.service';
import {
  CreatePaymentPartDto,
  UpdatePaymentPartDto,
} from './dto/payment-part.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentMethod } from 'src/common/enums/payment-method.enum';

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
  create(@Body() body: CreatePaymentPartDto) {
    const methodKey = body.method.toUpperCase() as keyof typeof PaymentMethod;

    if (!PaymentMethod[methodKey]) {
      throw new BadRequestException('Método de pago inválido');
    }

    return this.service.create({
      ...body,
      method: PaymentMethod[methodKey],
    });
  }

  @Post('upload-proof')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Subir comprobante de pago y crear PaymentPart' })
  async uploadProof(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      paymentId: number;
      method: string;
      amount: number;
    },
    @Request() req,
  ) {
    if (!file) throw new BadRequestException('No se subió ningún archivo');

    const methodKey = body.method.toUpperCase() as keyof typeof PaymentMethod;

    if (!PaymentMethod[methodKey]) {
      throw new BadRequestException('Método de pago inválido');
    }

    const { url } = await this.cloudinaryService.uploadFile(
      file.buffer,
      'payment_proofs',
    );

    const newPaymentPart = await this.service.create({
      paymentId: Number(body.paymentId),
      method: PaymentMethod[methodKey],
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
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePaymentPartDto,
  ) {
    const methodKey = dto.method?.toUpperCase() as keyof typeof PaymentMethod;

    return this.service.update(id, {
      ...dto,
      method: dto.method ? PaymentMethod[methodKey] : undefined,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a payment part' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}