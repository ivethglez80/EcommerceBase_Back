
import { ApiProperty } from '@nestjs/swagger';

export class ProductInFavoriteDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  digital: boolean;
}

export class FavoriteProductResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: ProductInFavoriteDto })
  product: ProductInFavoriteDto;
}
