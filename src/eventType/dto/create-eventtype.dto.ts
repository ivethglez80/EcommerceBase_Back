import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEventTypeDto {
  @ApiProperty({ example: 'Cumpleaños' })
  @IsString()
  @MinLength(2)
  name: string;
}