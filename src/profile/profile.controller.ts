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
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('profiles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  @ApiOperation({ summary: 'Create profile' })
  create(@Body() dto: CreateProfileDto, @Request() req) {
    const { userId, role } = req.user;    
    return this.profileService.create(dto, userId, role);
  }

  @Get()
  @ApiOperation({ summary: 'Get all profiles (admin only)' })
  findAll(@Request() req) {
    if (req.user.role !== 'ADMIN') throw new ForbiddenException();
    return this.profileService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one profile by ID' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const { userId: currentUserId, role } = req.user;
    return this.profileService.findOne(id, currentUserId, role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a profile by ID' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProfileDto,
    @Request() req,
  ) {
    const { userId: currentUserId, role } = req.user;
    console.log('📦 Body recibido:', dto); 
    return this.profileService.update(id, dto, currentUserId, role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete profile by ID (admin only)' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.profileService.remove(id, req.user.role);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get profile by userId' })
  getByUserId(@Param('userId', ParseIntPipe) userId: number, @Request() req) {
    const { userId: currentUserId, role } = req.user;
    return this.profileService.findByUserId(userId, currentUserId, role);
  }
}
