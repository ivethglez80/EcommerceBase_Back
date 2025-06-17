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
import { ThemeService } from './theme.service';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('themes')
@Controller('themes')
export class ThemeController {
  constructor(private readonly themeService: ThemeService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new theme (admin only)' })
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateThemeDto, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can create themes');
    }
    return this.themeService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all themes (public)' })
  findAll() {
    return this.themeService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get theme by ID (public)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.themeService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update theme (admin only)' })
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateThemeDto,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update themes');
    }
    return this.themeService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete theme (admin only)' })
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete themes');
    }
    return this.themeService.remove(id);
  }
}
