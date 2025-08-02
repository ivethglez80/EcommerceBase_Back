import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  
  @ApiProperty()
  @IsNumber()
  price: number;
  
  @ApiProperty()
  @IsNumber()
  height: number;
  
  @ApiProperty()
  @IsNumber()
  width: number;
  
  @ApiProperty()
  @IsNumber()
  depth: number;
  
  @ApiProperty()
  @IsNumber()
  productWeight: number;
  
  @ApiProperty()
  @IsBoolean()
  digital: boolean;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  instant: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  digitalProductUrl?: string;
  
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  stock?: number;

  @ApiProperty()
  @IsNumber()
  categoryId: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  eventId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  themeId?: number;
}
