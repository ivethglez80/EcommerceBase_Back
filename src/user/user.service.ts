import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import * as bcrypt from 'bcrypt';


@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        lastname: true,
        email: true,
        role: true,
        avatarImg: true,
        createdAt: true,
      },
    });
  }

  async update(id: number, dto: UpdateUserDto, requesterId: number, requesterRole: string) {
    if (requesterRole !== 'ADMIN' && id !== requesterId) {
      throw new ForbiddenException();
    }

    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async updateRole(id: number, dto: UpdateUserRoleDto, requesterRole: string) {
    if (requesterRole !== 'ADMIN') {
      throw new ForbiddenException();
    }

    return this.prisma.user.update({
      where: { id },
      data: { role: dto.role },
    });
  }

  async remove(id: number, requesterId: number, requesterRole: string) {
    if (requesterRole !== 'ADMIN' && id !== requesterId) {
      throw new ForbiddenException();
    }

    return this.prisma.user.delete({ where: { id } });
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundException('User not found');

  const passwordMatch = await bcrypt.compare(dto.currentPassword, user.password);
  if (!passwordMatch) throw new ForbiddenException('Incorrect current password');

  const hashed = await bcrypt.hash(dto.newPassword, 10);
  return this.prisma.user.update({
    where: { id: userId },
    data: { password: hashed },
  });
}
}
