import { IsOptional, IsString, IsDateString, IsInt, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum DocumentType {
  DNI = 'DNI',
  CUIL = 'CUIL',
  CUIT = 'CUIT',
  OTRO = 'OTRO',
}

export enum TaxCategory {
  CONSUMIDOR_FINAL = 'CONSUMIDOR_FINAL',
  RESPONSABLE_INSCRIPTO = 'RESPONSABLE_INSCRIPTO',
  OTRO = 'OTRO',
}

export class CreateProfileDto {
  @ApiProperty()
  @IsInt()
  userId: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  birthdate?: string;

  @ApiProperty({ required: false, enum: DocumentType })
  @IsOptional()
  @IsEnum(DocumentType)
  documentType?: DocumentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;

  @ApiProperty({ required: false, enum: TaxCategory })
  @IsOptional()
  @IsEnum(TaxCategory)
  taxCategory?: TaxCategory;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  cuit?: string;
}
