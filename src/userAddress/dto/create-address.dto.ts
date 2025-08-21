// dto/create-address.dto.ts
import { IsString, IsInt } from 'class-validator';

export class CreateAddressDto {
  @IsString()
  streetName: string;

  @IsString()
  streetNumber: string;

  @IsString()
  floor: string;

  @IsString()
  apartment: string;

  @IsString()
  observation: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  provinceCode: string;

  @IsInt() 
  provinceId: number;

  @IsString()
  postalCode: string;

  @IsString()
  country: string;
}
 