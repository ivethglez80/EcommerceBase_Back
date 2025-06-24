import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePreferenceDto {
  @ApiProperty({ example: 123, description: 'ID del carrito' })
  @IsInt()
  @Min(1)
  cartId: number;
}
