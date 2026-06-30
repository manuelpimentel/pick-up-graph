import { IsEnum, IsInt, IsString, Min, MinLength } from 'class-validator';
import { SupplyCategory } from '../../../shared/supply-category';
import { Urgency } from '../domain/urgency';

export class PostNeedDto {
  @IsString()
  @MinLength(1)
  institutionLocationId!: string;

  @IsEnum(SupplyCategory)
  category!: SupplyCategory;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsEnum(Urgency)
  urgency!: Urgency;
}
