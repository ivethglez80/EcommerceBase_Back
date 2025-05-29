import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  UseGuards,
  Request,
  Get,
  ParseIntPipe,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQtyDto } from './dto/update-cart-qty.dto';

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get or create pending cart for the logged user' })
  getOrCreate(@Request() req) {
    return this.cartService.createOrGetPendingCart(req.user.id);
  }

  @Post('add')
  @ApiOperation({ summary: 'Add product to cart or update quantity if exists' })
  addToCart(@Request() req, @Body() dto: AddToCartDto) {
    return this.cartService.addProduct(
      req.user.id,
      dto.productId,
      dto.quantity,
    );
  }

  @Delete('remove/:productId')
  @ApiOperation({ summary: 'Remove product from cart' })
  removeFromCart(
    @Request() req,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeProduct(req.user.id, productId);
  }

  @Patch('update-qty')
  @ApiBody({ type: UpdateCartQtyDto })
  @ApiOperation({ summary: 'Update quantity of a product in the cart' })
  updateQuantity(@Request() req, @Body() dto: UpdateCartQtyDto) {
    return this.cartService.updateQuantity(
      req.user.id,
      dto.productId,
      dto.quantity,
    );
  }
}
