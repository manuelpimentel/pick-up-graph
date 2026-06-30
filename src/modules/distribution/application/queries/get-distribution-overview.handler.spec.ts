import { GetDistributionOverviewHandler } from './get-distribution-overview.handler';
import { GetDistributionOverviewQuery } from './get-distribution-overview.query';
import { GetLocationsQuery } from '../../../locations/application/queries/get-locations.query';
import { GetSupplyOnHandQuery } from '../../../custody/application/queries/get-supply-on-hand.query';
import { GetOpenNeedsQuery } from '../../../needs/application/queries/get-open-needs.query';
import { SupplyCategory } from '../../../../shared/supply-category';

describe('GetDistributionOverviewHandler', () => {
  it('gathers nodes, supply and demand and computes the overlay', async () => {
    const queryBus = {
      execute: async (q: any) => {
        if (q instanceof GetLocationsQuery) {
          return [
            { id: 'A', name: 'Centro A', type: 'COLLECTION_CENTER', lat: 10.0, lng: -66.9 },
            { id: 'B', name: 'Hospital B', type: 'DESTINATION_INSTITUTION', lat: 10.1, lng: -66.9 },
          ];
        }
        if (q instanceof GetSupplyOnHandQuery) {
          return [{ locationId: 'A', category: SupplyCategory.Water, units: 50 }];
        }
        if (q instanceof GetOpenNeedsQuery) {
          return [
            { locationId: 'B', category: SupplyCategory.Water, quantity: 30, urgency: 'CRITICAL' },
          ];
        }
        return [];
      },
    } as any;

    const overview = await new GetDistributionOverviewHandler(queryBus).execute(
      new GetDistributionOverviewQuery(),
    );

    expect(overview.suggestions).toHaveLength(1);
    expect(overview.suggestions[0]).toMatchObject({
      category: SupplyCategory.Water,
      fromLocationId: 'A',
      toLocationId: 'B',
      units: 30,
    });
  });
});
