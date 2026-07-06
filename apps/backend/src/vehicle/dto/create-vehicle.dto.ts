import { IsEnum, IsString } from 'class-validator';

import { TypeVehicle } from 'src/generated/prisma';

export class CreateVehicleDto {
  @IsEnum(TypeVehicle)
  type!: TypeVehicle;

  @IsString()
  plate!: string;
}
