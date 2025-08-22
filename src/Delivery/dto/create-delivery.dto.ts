import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsDateString,
  IsBoolean,
  IsUrl,
  IsNumber,
} from 'class-validator';
import { Delivery_method, DeliveryStatus } from '@prisma/client';

export class CreateDeliveryDto {
  @IsInt()
  cartId: number;

  @IsEnum(Delivery_method)
  method: Delivery_method;

  @IsOptional()
  @IsInt()
  addressId?: number;

  @IsOptional()
  @IsString()
  personName?: string;

  @IsOptional()
  @IsString()
  personPhone?: string;

  @IsOptional()
  @IsString()
  appName?: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @IsOptional()
  @IsDateString()
  sentDate?: string;

  @IsOptional()
  @IsDateString()
  receivedDate?: string;

  @IsOptional()
  @IsEnum(DeliveryStatus)
  deliveryStatus?: DeliveryStatus;

  @IsOptional()
  @IsBoolean()
  deliveryDigital?: boolean;

  @IsOptional()
  @IsUrl()
  digitalUrl?: string;

}
