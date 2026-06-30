import { SupplyCategory } from '../../../../shared/supply-category';

export interface SupplyOnHandView {
  locationId: string;
  category: SupplyCategory;
  units: number;
}

// Read model: units currently on hand per location + category (parcels in the chain right now).
export class GetSupplyOnHandQuery {}
