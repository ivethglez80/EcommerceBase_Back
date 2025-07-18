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

  @Get('pending/no-payments')
  @ApiOperation({
    summary: 'Obtener carrito pendiente sin pagos para usuario logueado',
  })
  getPendingCartWithoutPayments(@Request() req) {
    return this.cartService.getPendingCartWithoutPayments(req.user.userId);
  }

  @Get('pending/with-payments')
  @ApiOperation({
    summary: 'Obtener carritos pendientes con pagos para usuario logueado',
  })
  getPendingCartsWithPayments(@Request() req) {
    return this.cartService.getPendingCartsWithPayments(req.user.userId);
  }

  @Get(':cartId')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Obtener carrito por ID con toda su información (Admin)',
  })
  getCartById(@Param('cartId', ParseIntPipe) cartId: number) {
    return this.cartService.getCartById(cartId);
  }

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

  @Patch('apply-coupon')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  applyCoupon(@Body() dto: ApplyCouponDto, @Request() req) {
    return this.cartService.applyCouponToCart(req.user.id, dto.code);
  }

  @Patch('remove-coupon')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  @ApiOperation({ summary: 'Remove applied coupon from cart' })
  removeCoupon(@Request() req) {
    return this.cartService.removeCouponFromCart(req.user.id);
  }

  @Get('user/:userId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get pending cart of a specific user (admin only)' })
  getCartByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getPendingCartByUserId(userId);
  }

  @Get('all/user/:userId')
  @Roles(Role.ADMIN, Role.CUSTOMER)
  @ApiOperation({ summary: 'Get all carts of a specific user (admin only)' })
  getAllCartsByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getAllCartsByUser(userId);
  }

  @Get('top-products')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get top selling products by date range' })
  getTopSellingProducts(
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('order') order: 'asc' | 'desc' = 'desc',
  ) {
    if (!start || !end) {
      throw new BadRequestException(
        'start and end query parameters are required',
      );
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    return this.cartService.getTopSellingProducts(startDate, endDate, order);
  }

  @Get('delivery/status')
  @Roles(Role.ADMIN)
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
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get carts with digital products and completed payments',
  })
  getDigitalCompletedCarts() {
    return this.cartService.getDigitalCompletedCarts();
  }
}
