import { SupplyCategory } from '../../../../shared/supply-category';
import { Urgency } from '../urgency';

export class NeedPostedEvent {
  constructor(
    public readonly needId: string,
    public readonly institutionLocationId: string,
    public readonly category: SupplyCategory,
    public readonly quantity: number,
    public readonly urgency: Urgency,
  ) {}
}
