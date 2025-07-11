// dto/create-address.dto.ts
import { IsString } from 'class-validator';

export class CreateAddressDto {
  @IsString()
  street: string;

  @IsString()
  streetNumber: string;

  @IsString()
  floor: string;

  @IsString()
  department: string;

  @IsString()
  observation: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  zipCode: string;

  @IsString()
  country: string;
}
