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
  UseInterceptors,
  Header,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadedFile } from '@nestjs/common';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  findAll(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can access all users');
    }
    return this.userService.findAll();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user data (self or admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    return this.userService.update(id, dto, req.user.id, req.user.role, file);
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Update user role (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserRoleDto,
    @Request() req,
  ) {
    return this.userService.updateRole(id, dto, req.user.role);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: 'Change user password (self or admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  changePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangePasswordDto,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN' && req.user.userId !== id) {
      throw new ForbiddenException('You can only change your own password');
    }
    return this.userService.changePassword(id, dto);
  }

  @Patch(':id/avatar')
  @ApiOperation({ summary: 'Change user avatar (self or admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload or replace user avatar' })
  updateAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    if (req.user.role !== 'ADMIN' && req.user.userId  !== id) {
      throw new ForbiddenException('You can only update your own avatar');
    }
    return this.userService.updateAvatar(id, file);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.userService.remove(id, req.user.id, req.user.role);
  }

  @UseGuards(JwtAuthGuard)
  @Get('subscribers')
  @ApiOperation({ summary: 'Get all users subscribed to news (admin only)' })
  findAllSubscribed(@Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException();
    }
    return this.userService.findAllSubscribed();
  }

  @UseGuards(JwtAuthGuard)
  @Get('export-subscribed')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename=suscriptores.csv')
  async exportSubscribed() {
    return this.userService.exportSubscribedToCSV();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single user with related data (admin only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can access this data');
    }
    return this.userService.findOne(id);
  }
}
