import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateProductCategoryDto {
  @ApiPropertyOptional({ example: 'Electronics & Gadgets' })
  @IsOptional()
  @IsString()
  name?: string;
}
