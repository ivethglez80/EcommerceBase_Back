import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { FavoriteService } from './favorite.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { FavoriteProductResponseDto } from './dto/favorite-product-response.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ApiOkResponse } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @Post()
  addFavorite(@Body() dto: CreateFavoriteDto, @Request() req) {
    return this.favoriteService.addFavorite(req.user.userId, dto.productId);
  }

  @Delete(':productId')
  removeFavorite(
    @Param('productId', ParseIntPipe) productId: number,
    @Request() req,
  ) {
    return this.favoriteService.removeFavorite(req.user.userId, productId);
  }

  @Get()
  getFavorites(@Request() req) {
    return this.favoriteService.getFavorites(req.user.id);
  }

  @Get(':productId')
  async isFavorite(
    @Param('productId', ParseIntPipe) productId: number,
    @Request() req,
  ) {
    const result = await this.favoriteService.isFavorite(
      req.user.id,
      productId,
    );
    return { isFavorite: result };
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
   @ApiOkResponse({
    description: 'Lista de favoritos del usuario con información del producto',
    type: FavoriteProductResponseDto,
    isArray: true,
  })

  
  getFavoritesByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.favoriteService.getFavorites(userId);
  }
}
