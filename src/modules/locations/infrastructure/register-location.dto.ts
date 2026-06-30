import { IsEnum, IsNumber, IsString, MinLength } from 'class-validator';
import { LocationType } from '../domain/location-type';

export class RegisterLocationDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsEnum(LocationType)
  type!: LocationType;

  @IsNumber()
  lat!: number;

  @IsNumber()
  lng!: number;
}
