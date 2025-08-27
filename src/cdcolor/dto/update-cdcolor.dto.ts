import { PartialType } from '@nestjs/swagger';
import { CreateCDColorDto } from './create-cdcolor.dto';

export class UpdateCDColorDto extends PartialType(CreateCDColorDto) {}
