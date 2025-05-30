import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class CreateRefundDto {
  @IsNumber()
  cartId: number;

  @IsNumber()
  productId: number;

  @IsNumber()
  userId: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsNumber()
  amount: number;
}