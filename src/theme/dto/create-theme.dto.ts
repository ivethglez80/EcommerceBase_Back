import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateThemeDto {
  @ApiProperty({ example: 'Batman' })
  @IsString()
  @MinLength(2)
  name: string;
}