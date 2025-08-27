import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, IsOptional, IsString } from 'class-validator';

export class UpdateCartQtyDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  quantity: number;

  // --- Opcional: diseño personalizado ---
  @ApiPropertyOptional({ example: 3, description: 'ID de color de fondo' })
  @IsOptional()
  @IsInt()
  bgColorId?: number;

  @ApiPropertyOptional({ example: 5, description: 'Texto personalizado' })
  @IsOptional()
  @IsString()
  text?: string;

  @ApiPropertyOptional({ example: 2, description: 'ID de color de texto' })
  @IsOptional()
  @IsInt()
  textColorId?: number;

  @ApiPropertyOptional({ example: 1, description: 'ID de fuente de texto' })
  @IsOptional()
  @IsInt()
  textFontId?: number;

  @ApiPropertyOptional({
    example: 16,
    description: 'Tamaño de fuente de texto',
  })
  @IsOptional()
  @IsInt()
  textFontSize?: number;

  @ApiPropertyOptional({ example: 'SOLID', description: 'Estilo de borde' })
  @IsOptional()
  @IsString()
  borderStyle?: string;

  @ApiPropertyOptional({ example: 4, description: 'ID de color de borde' })
  @IsOptional()
  @IsInt()
  borderColorId?: number;

  @ApiPropertyOptional({ example: 10, description: 'ID de imagen del diseño' })
  @IsOptional()
  @IsInt()
  imageId?: number;
}
