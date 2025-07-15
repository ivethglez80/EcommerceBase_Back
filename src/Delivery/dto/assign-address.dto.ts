import { IsInt } from 'class-validator';

export class AssignAddressDto {
  @IsInt()
  addressId: number;
}
