import { Controller, Post, Body } from '@nestjs/common';
import { PublicSubscriptionService } from './public-subscription.service';
import { PublicSubscribeDto } from './dto/public-subscribe.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('public')
@Controller('subscribe')
export class PublicSubscriptionController {
  constructor(private readonly service: PublicSubscriptionService) {}

  @Post()
  @ApiOperation({ summary: 'Subscribe with email to receive news (no login)' })
  subscribe(@Body() dto: PublicSubscribeDto) {
    return this.service.subscribe(dto);
  }
}
