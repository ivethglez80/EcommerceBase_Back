import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { StoreService } from './store.service';
import { UpdateStoreDto } from './dto/update-store.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@ApiTags('Store')
@ApiBearerAuth()
@Controller('store')
@UseGuards(JwtAuthGuard) 
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener información de la tienda' })
  getStore() {
    return this.storeService.getStore();
  }

  @Put()
  @ApiOperation({ summary: 'Actualizar información de la tienda' })
  updateStore(@Body() updateStoreDto: UpdateStoreDto) {    
    return this.storeService.updateStore(1, updateStoreDto);
  }
}
