import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { User } from '../generated/prisma';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getAllUsers() {
    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
      },
    });
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    const exists = await this.prisma.user.findUnique({
      where: {
        phone: dto.phone,
      },
    });

    if (exists) {
      throw new ConflictException('The phone number is already registered');
    }

    return this.prisma.user.create({
      data: {
        name: dto.name,
        phone: dto.phone,
      },
    });
  }

  async updateUser(
    id: string,

    dto: UpdateUserDto,
  ): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.phone) {
      const exists = await this.prisma.user.findUnique({
        where: {
          phone: dto.phone,
        },
      });

      if (exists && exists.id !== id) {
        throw new ConflictException('Number already registered');
      }
    }

    return this.prisma.user.update({
      where: {
        id,
      },

      data: dto,
    });
  }

  async deleteUser(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        deletedAt: new Date(),
      },
    });
  }

  async restoreUser(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.deletedAt === null) {
      throw new ConflictException('The user is already active');
    }

    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        deletedAt: null,
      },
    });
  }
}
