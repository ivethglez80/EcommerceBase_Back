import { IsInt } from 'class-validator';

export class RemoveFavoriteDto {
  @IsInt()
  productId: number;
}
