import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { DriverModule } from './driver/driver.module';
import { VehicleModule } from './vehicle/vehicle.module';

@Module({
  imports: [UserModule, DriverModule, VehicleModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
