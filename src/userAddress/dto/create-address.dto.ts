import { IsInt, IsString } from 'class-validator';

export class CreateAddressDto {
  @IsInt()
  userId: number;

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
