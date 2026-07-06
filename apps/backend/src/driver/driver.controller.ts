import { Controller, Get, Post, Param, Patch, Body } from '@nestjs/common';

import { DriverService } from './driver.service';
import { UpdateAvailabilityDto } from '../driver/dto/update-availability.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Get()
  async getAllDrivers() {
    return this.driverService.getAllDrivers();
  }

  @Get(':id')
  async getDriverById(@Param('id') id: string) {
    return this.driverService.getDriverById(id);
  }

  @Post(':id/become-driver')
  async becomeDriver(
    @Param('id')
    id: string,
  ) {
    return this.driverService.becomeDriver(id);
  }

  @Patch(':id/remove-driver')
  async removeDriver(
    @Param('id')
    id: string,
  ) {
    return this.driverService.removeDriver(id);
  }

  @Patch(':id/restore-driver')
  async restoreDriver(
    @Param('id')
    id: string,
  ) {
    return this.driverService.restoreDriver(id);
  }

  @Patch(':driverId/availability')
  async updateAvailability(
    @Param('driverId')
    driverId: string,

    @Body()
    dto: UpdateAvailabilityDto,
  ) {
    return this.driverService.updateAvailability(driverId, dto);
  }
}
