import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Vehicle } from 'src/generated/prisma';

@Injectable()
export class VehicleService {
  constructor(private prisma: PrismaService) {}
  async getAllVehicles() {
    return this.prisma.vehicle.findMany({
      where: {
        deletedAt: null,
      },
    });
  }

  async getVehicleById(id: string) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  async createVehicle(
    driverId: string,

    dto: CreateVehicleDto,
  ): Promise<Vehicle> {
    const driver = await this.prisma.driver.findFirst({
      where: {
        id: driverId,
        deletedAt: null,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    const exists = await this.prisma.vehicle.findUnique({
      where: {
        plate: dto.plate,
      },
    });

    if (exists) {
      throw new ConflictException('Plate already registered');
    }

    return this.prisma.vehicle.create({
      data: {
        driverId,

        type: dto.type,

        plate: dto.plate,
      },
    });
  }

  async updateVehicle(
    vehicleId: string,

    dto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: {
        id: vehicleId,
        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (dto.plate) {
      const exists = await this.prisma.vehicle.findUnique({
        where: {
          plate: dto.plate,
        },
      });

      if (exists && exists.id !== vehicleId) {
        throw new ConflictException('Plate already registered');
      }
    }

    return this.prisma.vehicle.update({
      where: {
        id: vehicleId,
      },

      data: {
        ...(dto.type && {
          type: dto.type,
        }),

        ...(dto.plate && {
          plate: dto.plate,
        }),
      },
    });
  }

  async removeVehicle(vehicleId: string): Promise<Vehicle> {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: {
        id: vehicleId,

        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return this.prisma.vehicle.update({
      where: {
        id: vehicleId,
      },

      data: {
        deletedAt: new Date(),

        isActive: false,
      },
    });
  }

  async restoreVehicle(vehicleId: string): Promise<Vehicle> {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: {
        id: vehicleId,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.deletedAt === null) {
      throw new ConflictException('Vehicle already active');
    }

    return this.prisma.vehicle.update({
      where: {
        id: vehicleId,
      },

      data: {
        deletedAt: null,

        isActive: false,
      },
    });
  }

  async activateVehicle(vehicleId: string): Promise<Vehicle> {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: {
        id: vehicleId,

        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    const [, activatedVehicle] = await this.prisma.$transaction([
      this.prisma.vehicle.updateMany({
        where: {
          driverId: vehicle.driverId,

          deletedAt: null,
        },

        data: {
          isActive: false,
        },
      }),

      this.prisma.vehicle.update({
        where: {
          id: vehicleId,
        },

        data: {
          isActive: true,
        },
      }),
    ]);

    return activatedVehicle;
  }

  async deactivateVehicle(vehicleId: string): Promise<Vehicle> {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: {
        id: vehicleId,

        deletedAt: null,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (!vehicle.isActive) {
      throw new ConflictException('Vehicle already inactive');
    }

    return this.prisma.vehicle.update({
      where: {
        id: vehicleId,
      },

      data: {
        isActive: false,
      },
    });
  }
}
