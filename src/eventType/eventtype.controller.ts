import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { EventTypeService } from './eventtype.service';
import { CreateEventTypeDto } from './dto/create-eventtype.dto';
import { UpdateEventTypeDto } from './dto/update-eventtype.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('event-types')
@Controller('event-types')
export class EventTypeController {
  constructor(private readonly eventTypeService: EventTypeService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new event type (admin only)' })
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateEventTypeDto, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can create event types');
    }
    return this.eventTypeService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all event types (public)' })
  findAll() {
    return this.eventTypeService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event type by ID (public)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.eventTypeService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update event type (admin only)' })
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventTypeDto,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update event types');
    }
    return this.eventTypeService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete event type (admin only)' })
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete event types');
    }
    return this.eventTypeService.remove(id);
  }
}
