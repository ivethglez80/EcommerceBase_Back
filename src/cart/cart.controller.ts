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
  Query,
  BadRequestException,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartQtyDto } from './dto/update-cart-qty.dto';
import { ApplyCouponDto } from './dto/apply-coupon.dto';
import { TopProductsQueryDto } from './dto/top-products.dto';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { DeliveryStatus } from '@prisma/client';

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get or create pending cart for the logged user' })
  getOrCreate(@Request() req) {
    return this.cartService.createOrGetPendingCart(req.user.userId);
  }

  @Get('all')
  @ApiOperation({ summary: 'Get all carts (admin only)' })
  getAllCarts() {
    return this.cartService.getAllCarts();
  }

  @Get('orders-to-send')
  @ApiOperation({ summary: 'Get all carts (admin only)' })
  getOrdersToSend() {
    return this.cartService.getOrdersToSend();
  }

  @Get('digitals-to-send')
  @ApiOperation({ summary: 'Get all carts (admin only)' })
  getDigitalsToSend() {
    return this.cartService.getDigitalsToSend();
  }

  @Get('with-custom-design')
  @ApiOperation({ summary: 'Get all carts (admin only)' })
  getCartsWithCustomDesigns() {
    return this.cartService.getCartsWithCustomDesigns();
  }
  
  @Get('detalle/:cartId')
  @ApiOperation({
    summary: 'Obtener carrito por ID con toda su información (Admin)',
  })
  getCartById(@Param('cartId', ParseIntPipe) cartId: number) {
    return this.cartService.getCartById(cartId);
  }

  @Get('pending/no-payments')
  @ApiOperation({
    summary: 'Obtener carrito pendiente sin pagos para usuario logueado',
  })
  getPendingCartWithoutPayments(@Request() req) {
    return this.cartService.getPendingCartWithoutPayments(req.user.userId);
  }

  @Get('/pending/with-payments')
  @ApiOperation({
    summary: 'Obtener carritos pendientes con pagos para usuario logueado',
  })
  getPendingCartsWithPayments(@Request() req) {
    return this.cartService.getPendingCartsWithPayments(req.user.userId);
  }

  @Get('allpending/with-payments')
  @ApiOperation({
    summary: 'Obtener carritos pendientes con pagos para usuario logueado',
  })
  getAllCartsWithPayments(@Request() req) {
    return this.cartService.getAllCartsWithPaymentReview();
  }


  // @Get('completed-delivered-with-payments-no-refunds')
  // @ApiOperation({
  //   summary:
  //     'Get carts with status COMPLETED, delivery DELIVERED, payments COMPLETED, and no refunds',
  // })
  // async getCompletedDeliveredCarts() {
  //   return this.cartService.findCompletedDeliveredWithPaymentsNoRefunds();
  // }

  @Post('add')
  @ApiOperation({ summary: 'Add product to cart or update quantity if exists' })
  addToCart(@Request() req, @Body() dto: AddToCartDto) {
    return this.cartService.addProduct(
      req.user.userId,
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
    return this.cartService.removeProduct(req.user.userId, productId);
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

  @Patch('apply-coupon')
  applyCoupon(@Body() dto: ApplyCouponDto, @Request() req) {
    return this.cartService.applyCouponToCart(req.user.id, dto.code);
  }

  @Patch('remove-coupon')
  @ApiOperation({ summary: 'Remove applied coupon from cart' })
  removeCoupon(@Request() req) {
    return this.cartService.removeCouponFromCart(req.user.id);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get pending cart of a specific user (admin only)' })
  getCartByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getPendingCartByUserId(userId);
  }

  @Get('all/user/:userId')
  @ApiOperation({ summary: 'Get all carts of a specific user (admin only)' })
  getAllCartsByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getAllCartsByUser(userId);
  }

  @Get('reporte/top-products')
  @ApiOperation({ summary: 'Get top selling products' })
  getTopSellingProducts() {
    return this.cartService.getTopSellingProducts();
  }

  @Get('delivery/status')
  @ApiOperation({ summary: 'Get carts filtered by deliveryStatus' })
  findByDeliveryStatus(@Query('statuses') statuses?: string) {
    const defaultStatuses: DeliveryStatus[] = [
      'PREPARING',
      'READY_FOR_PICKUP',
      'READY_FOR_SHIPMENT',
      'IN_TRANSIT',
    ];
    const statusArray = statuses
      ? (statuses.split(',') as DeliveryStatus[])
      : defaultStatuses;

    return this.cartService.getCartsByDeliveryStatus(statusArray);
  }

  @Get('digital/completed')
  @ApiOperation({
    summary: 'Get carts with digital products and completed payments',
  })
  getDigitalCompletedCarts() {
    return this.cartService.getDigitalCompletedCarts();
  }
}
