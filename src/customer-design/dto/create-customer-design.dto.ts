import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';

export enum BorderStyle {
  SOLID = 'SOLID',
  DOTTED = 'DOTTED',
  DASHED = 'DASHED',
}

export class CreateCustomerDesignDto {
  @ApiProperty({
    example: 'Pedro Rodriguez',
    description: 'Texto personalizado a mostrar',
  })
  @IsNotEmpty()
  text: string;

  @ApiProperty({ example: 1, description: 'ID color de fondo (CDColor)' })
  @IsInt()
  bgColorId: number;

  @ApiProperty({ example: 2, description: 'ID color de texto (CDColor)' })
  @IsInt()
  textColorId: number;

  @ApiProperty({ example: 3, description: 'ID de la fuente (CDFont)' })
  @IsInt()
  textFontId: number;

  @ApiProperty({ example: 16, description: 'Tamaño de fuente de texto' })
  @IsInt()
  textFontSize?: number;

  @ApiProperty({ enum: BorderStyle, example: BorderStyle.DOTTED })
  @IsEnum(BorderStyle)
  borderStyle: BorderStyle;

  @ApiProperty({ example: 4, description: 'ID color del borde (CDColor)' })
  @IsInt()
  borderColorId: number;

  @ApiProperty({
    example: 7,
    required: false,
    description: 'ID de imagen opcional (CDDesignImage/DesignImage)',
  })
  @IsOptional()
  @IsInt()
  imageId?: number;
}
