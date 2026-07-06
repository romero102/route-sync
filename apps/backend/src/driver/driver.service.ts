import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Role, User } from '../generated/prisma';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateAvailabilityDto } from '../driver/dto/update-availability.dto';

@Injectable()
export class DriverService {
  constructor(private prisma: PrismaService) {}

  async getAllDrivers() {
    return this.prisma.driver.findMany({
      where: {
        deletedAt: null,
      },
    });
  }

  async getDriverById(driverId: string) {
    const driver = await this.prisma.driver.findFirst({
      where: {
        id: driverId,
        deletedAt: null,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async becomeDriver(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },

      include: {
        driver: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.driver) {
      throw new ConflictException('User is already driver');
    }

    const [, updatedUser] = await this.prisma.$transaction([
      this.prisma.driver.create({
        data: {
          userId: id,
        },
      }),

      this.prisma.user.update({
        where: {
          id,
        },

        data: {
          roles: {
            push: Role.DRIVER,
          },
        },
      }),
    ]);

    return updatedUser;
  }

  async removeDriver(driverId: string): Promise<User> {
    const driver = await this.prisma.driver.findFirst({
      where: {
        id: driverId,
        deletedAt: null,
      },

      include: {
        user: true,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    const [, updatedUser] = await this.prisma.$transaction([
      this.prisma.driver.update({
        where: {
          id: driver.id,
        },

        data: {
          deletedAt: new Date(),
          isAvailable: false,
        },
      }),

      this.prisma.user.update({
        where: {
          id: driver.userId,
        },

        data: {
          roles: driver.user.roles.filter((role) => role !== Role.DRIVER),
        },
      }),
    ]);

    return updatedUser;
  }

  async restoreDriver(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },

      include: {
        driver: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.driver) {
      throw new ConflictException('User never was driver');
    }

    if (user.driver.deletedAt === null) {
      throw new ConflictException('Driver already active');
    }

    const [, updatedUser] = await this.prisma.$transaction([
      this.prisma.driver.update({
        where: {
          userId: id,
        },

        data: {
          deletedAt: null,

          isAvailable: false,
        },
      }),

      this.prisma.user.update({
        where: {
          id,
        },

        data: {
          roles: {
            push: Role.DRIVER,
          },
        },
      }),
    ]);

    return updatedUser;
  }

  async updateAvailability(
    driverId: string,

    dto: UpdateAvailabilityDto,
  ) {
    const driver = await this.prisma.driver.findFirst({
      where: {
        id: driverId,

        deletedAt: null,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return this.prisma.driver.update({
      where: {
        id: driverId,
      },

      data: {
        isAvailable: dto.isAvailable,
      },
    });
  }
}
