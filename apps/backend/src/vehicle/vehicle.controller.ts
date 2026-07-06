import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';

import { VehicleService } from './vehicle.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get()
  async getAllVehicles() {
    return this.vehicleService.getAllVehicles();
  }

  @Get(':id')
  async getVehicleById(@Param('id') id: string) {
    return this.vehicleService.getVehicleById(id);
  }

  @Post(':driverId/vehicles')
  async createVehicle(
    @Param('driverId')
    driverId: string,

    @Body()
    dto: CreateVehicleDto,
  ) {
    return this.vehicleService.createVehicle(driverId, dto);
  }

  @Patch(':vehicleId')
  async updateVehicle(
    @Param('vehicleId')
    vehicleId: string,

    @Body()
    dto: UpdateVehicleDto,
  ) {
    return this.vehicleService.updateVehicle(vehicleId, dto);
  }

  @Patch(':vehicleId/remove')
  async removeVehicle(
    @Param('vehicleId')
    vehicleId: string,
  ) {
    return this.vehicleService.removeVehicle(vehicleId);
  }

  @Patch(':vehicleId/restore')
  async restoreVehicle(
    @Param('vehicleId')
    vehicleId: string,
  ) {
    return this.vehicleService.restoreVehicle(vehicleId);
  }

  @Patch(':vehicleId/activate')
  async activateVehicle(
    @Param('vehicleId')
    vehicleId: string,
  ) {
    return this.vehicleService.activateVehicle(vehicleId);
  }

  @Patch(':vehicleId/deactivate')
  async deactivateVehicle(
    @Param('vehicleId')
    vehicleId: string,
  ) {
    return this.vehicleService.deactivateVehicle(vehicleId);
  }
}
