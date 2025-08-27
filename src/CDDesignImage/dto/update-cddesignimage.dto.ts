import { PartialType } from '@nestjs/swagger';
import { CreateCDDesignImageDto } from './create-cddesignimage.dto';

export class UpdateCDDesignImageDto extends PartialType(CreateCDDesignImageDto) {}
