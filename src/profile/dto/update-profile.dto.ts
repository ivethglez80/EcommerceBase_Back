import { PartialType } from '@nestjs/swagger';
import { CreateProfileDto, DocumentType, TaxCategory } from './create-profile.dto';
import { IsOptional, IsEnum } from 'class-validator';

export class UpdateProfileDto extends PartialType(CreateProfileDto) {
  @IsOptional()
  @IsEnum(DocumentType)
  documentType?: DocumentType;

  @IsOptional()
  @IsEnum(TaxCategory)
  taxCategory?: TaxCategory;
}
