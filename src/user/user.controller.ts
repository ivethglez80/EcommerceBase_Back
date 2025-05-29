import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Request,
  UseGuards,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users (admin only)' })
  findAll(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can access all users');
    }
    return this.userService.findAll();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user data (self or admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @Request() req,
  ) {
    return this.userService.update(id, dto, req.user.id, req.user.role);
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Update user role (admin only)' })
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserRoleDto,
    @Request() req,
  ) {
    return this.userService.updateRole(id, dto, req.user.role);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: 'Change user password (self or admin)' })
  changePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangePasswordDto,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN' && req.user.id !== id) {
      throw new ForbiddenException('You can only change your own password');
    }
    return this.userService.changePassword(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user (self or admin)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.userService.remove(id, req.user.id, req.user.role);
  }
}
