import { SupplyCategory } from '../../../../shared/supply-category';

export interface OpenNeedView {
  locationId: string;
  category: SupplyCategory;
  quantity: number;
  urgency: string;
}

export class GetOpenNeedsQuery {}
