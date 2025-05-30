import { IsInt, IsString } from 'class-validator';

export class CreateDeliveryImageDto {
  @IsInt()
  deliveryId: number;

  @IsString()
  url: string;
}