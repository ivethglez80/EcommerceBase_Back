
import { IsDateString, IsIn } from 'class-validator';

export class TopProductsQueryDto {
  @IsDateString()
  start: string;

  @IsDateString()
  end: string;

  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc';
}
