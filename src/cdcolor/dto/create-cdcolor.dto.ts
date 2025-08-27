import { ApiProperty } from '@nestjs/swagger';
import { IsHexColor, IsNotEmpty, IsString } from 'class-validator';

export class CreateCDColorDto {
  @ApiProperty({ example: 'Rojo', description: 'Nombre del color' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '#FF0000', description: 'Código hexadecimal del color' })
  @IsHexColor()
  hex: string;
}
