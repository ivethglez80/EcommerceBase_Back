import {
  IsOptional,
  IsBooleanString,
  IsNumberString,
  IsString,
} from 'class-validator';

export class FilterProductDto {
  @IsOptional()
  @IsNumberString({}, { message: 'categoryId debe ser un número en formato string' })
  categoryId?: string;

  @IsOptional()
  @IsNumberString({}, { message: 'eventId debe ser un número en formato string' })
  eventId?: string;

  @IsOptional()
  @IsNumberString({}, { message: 'themeId debe ser un número en formato string' })
  themeId?: string;

  @IsOptional()
  @IsBooleanString({ message: 'digital debe ser true o false como string' })
  digital?: string;

  @IsOptional()
  @IsString({ message: 'search debe ser un texto' })
  search?: string;
}
