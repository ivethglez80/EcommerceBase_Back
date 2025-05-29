import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty()
  @IsInt()
  cartId: number;

  @ApiProperty()
  @IsInt()
  userId: number;

  @ApiProperty()
  @IsPositive()
  amount: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  couponId?: number;
}

export class UpdatePaymentDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsPositive()
  amount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  couponId?: number;
}
