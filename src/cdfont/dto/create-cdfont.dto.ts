import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCDFontDto {
  @ApiProperty({ example: 'Arial', description: 'Nombre de la fuente' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: "'Arial', sans-serif", description: 'Valor CSS de la fuente' })
  @IsString()
  @IsNotEmpty()
  cssValue: string;
}
