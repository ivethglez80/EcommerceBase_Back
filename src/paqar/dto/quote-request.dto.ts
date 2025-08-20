// src/paqar/dto/rate-request.dto.ts
import { IsString, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class DimensionsDto {
  @IsNumber()
  weight: number; // gramos

  @IsNumber()
  height: number; // cm

  @IsNumber()
  width: number; // cm

  @IsNumber()
  length: number; // cm
}

export class PaqArRateRequestDto {
  @IsString()
  customerId: string;

  @IsString()
  postalCodeOrigin: string;

  @IsString()
  postalCodeDestination: string;

  @IsOptional()
  @IsString()
  deliveredType?: 'D' | 'S';

  @ValidateNested()
  @Type(() => DimensionsDto)
  dimensions: DimensionsDto;
}
