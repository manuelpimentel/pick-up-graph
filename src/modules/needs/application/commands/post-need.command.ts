import { SupplyCategory } from '../../../../shared/supply-category';
import { Urgency } from '../../domain/urgency';

export class PostNeedCommand {
  constructor(
    public readonly institutionLocationId: string,
    public readonly category: SupplyCategory,
    public readonly quantity: number,
    public readonly urgency: Urgency,
  ) {}
}
