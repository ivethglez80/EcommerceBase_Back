import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
  private prisma: PrismaService,
  private cloudinaryService: CloudinaryService,
) {}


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

  async update(
    id: number,
    dto: UpdateUserDto,
    requesterId: number,
    requesterRole: string,
    file?: Express.Multer.File,
  ) {
    if (requesterRole !== 'ADMIN' && id !== requesterId) {
      throw new ForbiddenException();
    }
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    let avatarImg = dto.avatarImg || user.avatarImg;
    let avatarPublicId = user.avatarPublicId;
    if (file) {
      if (user.avatarPublicId) {
        await this.cloudinaryService.deleteFile(user.avatarPublicId);
      }
      const { url, public_id } = await this.cloudinaryService.uploadFile(
        file.buffer,
        'users/avatars',
      );
      avatarImg = url;
      avatarPublicId = public_id;
    }
    return this.prisma.user.update({
      where: { id },
      data: {
        ...dto,
        avatarImg,
        avatarPublicId,
      },
    });
  }

  async updateAvatar(id: number, file: Express.Multer.File) {
  const user = await this.prisma.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundException('User not found');
  if (user.avatarImg?.includes('cloudinary.com')) {
    await this.cloudinaryService.deleteFile(user.avatarImg);
  }
  const { url } = await this.cloudinaryService.uploadFile(
    file.buffer,
    'users/avatar',
  );
  await this.prisma.user.update({
    where: { id },
    data: { avatarImg: url },
  });
  return { avatarImg: url }; 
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

    const passwordMatch = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );
    if (!passwordMatch)
      throw new ForbiddenException('Incorrect current password');

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });
  }

  
  async findAllSubscribed() {
    return this.prisma.user.findMany({
      where: { receiveNews: true },
      select: {
        id: true,
        name: true,
        lastname: true,
        email: true,
        createdAt: true,
      },
    });
  }

  async exportSubscribedToCSV() {
  const users = await this.findAllSubscribed();
  console.log("Usuarios suscritos:", users);
  if (users.length === 0) return "No hay suscriptores";
  let csv = 'Nombre,Apellido,Email,Fecha de Suscripción\n';  
  users.forEach(user => {
    csv += `"${user.name}","${user.lastname}","${user.email}","${user.createdAt}"\n`;
  });  
  return csv;
}

  async findOne(id: number) {
  const user = await this.prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      addresses: true,
      carts: true,
      favorites: true,
      payments: true,
      refunds: true,
    },
  });
  if (!user) {
    throw new NotFoundException('User not found');
  }
  return user;
}


}
