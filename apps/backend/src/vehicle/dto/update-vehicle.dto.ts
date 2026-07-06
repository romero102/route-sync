import { IsOptional, IsEnum, IsString } from 'class-validator';

import { TypeVehicle } from 'src/generated/prisma';

export class UpdateVehicleDto {
  @IsOptional()
  @IsEnum(TypeVehicle)
  type?: TypeVehicle;

  @IsOptional()
  @IsString()
  plate?: string;
}
