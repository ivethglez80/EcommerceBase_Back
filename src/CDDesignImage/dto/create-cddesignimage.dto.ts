import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCDDesignImageDto {
  @ApiProperty({ example: 'Gatito', description: 'Nombre descriptivo de la imagen' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
