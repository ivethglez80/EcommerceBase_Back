import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreateProvinceDto {
  @ApiProperty({ example: 'Buenos Aires' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 6500, description: 'Costo de envío en ARS' })
  @IsNumber()
  @IsPositive()
  shippingCost: number;
}
