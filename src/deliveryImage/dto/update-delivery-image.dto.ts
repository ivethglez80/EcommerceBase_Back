import { PartialType } from '@nestjs/swagger';
import { CreateDeliveryImageDto } from './create-delivery-image.dto';

export class UpdateDeliveryImageDto extends PartialType(CreateDeliveryImageDto) {}