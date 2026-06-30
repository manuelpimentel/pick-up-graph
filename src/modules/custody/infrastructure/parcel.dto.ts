import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { SupplyCategory } from '../domain/value-objects/supply-category';
import { TraceabilityTier } from '../domain/value-objects/traceability-tier';

export class ManifestLineDto {
  @IsEnum(SupplyCategory)
  category!: SupplyCategory;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class DeclareParcelDto {
  @ValidateNested({ each: true })
  @Type(() => ManifestLineDto)
  @ArrayMinSize(1)
  lines!: ManifestLineDto[];

  @IsEnum(TraceabilityTier)
  tier!: TraceabilityTier;

  @IsOptional()
  @IsString()
  donorId?: string;
}

export class IntakeDto {
  @IsString()
  holderId!: string;

  @IsString()
  locationId!: string;
}

export class ContentCheckDto {
  @IsString()
  checkerId!: string;

  @ValidateNested({ each: true })
  @Type(() => ManifestLineDto)
  @ArrayMinSize(1)
  actualLines!: ManifestLineDto[];
}
