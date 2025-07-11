import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const userExists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (userExists) {
      throw new ConflictException('Email already in use');
    }
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        lastname: dto.lastname,
        email: dto.email,
        password: hashedPassword,        
      },
    });
    const token = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
    });
    return {
      token,
      user: this.excludePassword(user),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const passwordMatch = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });
    const token = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        lastname: user.lastname,
        email: user.email,
      },
    };
  }

  async getUserById(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
      profile: true,
      addresses: true,
      //  más relaciones 
    },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.excludePassword(user);
  }
  private async generateToken(userId: number): Promise<string> {
    return this.jwt.signAsync({ sub: userId });
  }
  private excludePassword(user: any) {
    const { password, ...rest } = user;
    return rest;
  }

  async googleLogin(user: {
    email: string;
    name: string;
    lastname: string;
    picture: string;
  }): Promise<User> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: user.email },
    });
    if (existingUser) {
      await this.prisma.user.update({
        where: { id: existingUser.id },
        data: { lastLogin: new Date() },
      });
      return existingUser;
    }
    return this.prisma.user.create({
      data: {
        email: user.email,
        name: user.name,
        lastname: user.lastname,
        avatarImg: user.picture,
        password: '',
      },
    });
  }
}
