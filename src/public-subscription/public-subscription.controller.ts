import {
  Controller,
  Patch,
  Param,
  ParseIntPipe,
  Request,
  Post,
  Body,
} from '@nestjs/common';

import { PublicSubscriptionService } from './public-subscription.service';
import { PublicSubscribeDto } from './dto/public-subscribe.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('public-susbscription')
@Controller('subscribe')
export class PublicSubscriptionController {
  constructor(private readonly service: PublicSubscriptionService) {}

  @Post()
  @ApiOperation({ summary: 'Subscribe with email to receive news (no login)' })
  subscribe(@Body() dto: PublicSubscribeDto) {
    return this.service.subscribe(dto);
  }

  @Patch(':id/unsubscribe')
  @ApiOperation({ summary: 'Unsubscribe from newsletter (self or admin)' })
  unsubscribe(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.unsubscribe(id, req.user.id, req.user.role);
  }
}
