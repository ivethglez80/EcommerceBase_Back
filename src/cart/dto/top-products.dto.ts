import { IsOptional, IsIn } from 'class-validator';

export class TopProductsQueryDto {
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}
