import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { SupplyCategory } from '../../../../shared/supply-category';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { GetSupplyOnHandQuery, SupplyOnHandView } from './get-supply-on-hand.query';

@QueryHandler(GetSupplyOnHandQuery)
export class GetSupplyOnHandHandler
  implements IQueryHandler<GetSupplyOnHandQuery, SupplyOnHandView[]>
{
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
  ) {}

  async execute(_query: GetSupplyOnHandQuery): Promise<SupplyOnHandView[]> {
    const parcels = await this.repo.findInCustody();
    const totals = new Map<string, number>(); // `${locationId}|${category}`

    for (const parcel of parcels) {
      const locationId = parcel.currentLocationId;
      if (!locationId) continue;
      for (const line of parcel.manifest.lines) {
        const k = `${locationId}|${line.category}`;
        totals.set(k, (totals.get(k) ?? 0) + line.quantity);
      }
    }

    return [...totals].map(([k, units]) => {
      const [locationId, category] = k.split('|') as [string, SupplyCategory];
      return { locationId, category, units };
    });
  }
}
