import { PartialType } from '@nestjs/swagger';
import { CreateCDFontDto } from './create-cdfont.dto';

export class UpdateCDFontDto extends PartialType(CreateCDFontDto) {}
