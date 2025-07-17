
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async create(createProfileDto: CreateProfileDto, currentUserId: number, currentUserRole: string) {
    if (currentUserRole !== 'ADMIN' && createProfileDto.userId !== currentUserId) {
      throw new ForbiddenException('You are not allowed to create a profile for another user');
    }
    return this.prisma.profile.create({
      data: createProfileDto,
    });
  }

  async findAll() {
    return this.prisma.profile.findMany();
  }

  async findOne(id: number, currentUserId: number, currentUserRole: string) {
    const profile = await this.prisma.profile.findUnique({ where: { id } });
    if (!profile) throw new NotFoundException();
    if (currentUserRole !== 'ADMIN' && profile.userId !== currentUserId) {
      throw new ForbiddenException();
    }
    return profile;
  }

  async update(id: number, dto: UpdateProfileDto, currentUserId: number, currentUserRole: string) {
    const profile = await this.prisma.profile.findUnique({ where: { id } });
    if (!profile) throw new NotFoundException();
    console.log("currentuserrole:", currentUserRole);
    
    if (currentUserRole !== 'ADMIN' && profile.userId !== currentUserId) {
      throw new ForbiddenException();
    }
    return this.prisma.profile.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number, currentUserRole: string) {
    if (currentUserRole !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete profiles');
    }
    return this.prisma.profile.delete({
      where: { id },
    });
  }

  async findByUserId(userId: number, currentUserId: number, currentUserRole: string) {
  const profile = await this.prisma.profile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundException('Profile not found');
  if (currentUserRole !== 'ADMIN' && profile.userId !== currentUserId) {
    throw new ForbiddenException('You are not allowed to view this profile');
  }
  return profile;
}


}
