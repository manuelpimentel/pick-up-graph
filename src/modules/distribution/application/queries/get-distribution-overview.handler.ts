import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import {
  computeOverview,
  DemandPoint,
  DistributionOverview,
  NodePoint,
  SupplyPoint,
} from '../../domain/overview';
import { GetLocationsQuery } from '../../../locations/application/queries/get-locations.query';
import { GetSupplyOnHandQuery } from '../../../custody/application/queries/get-supply-on-hand.query';
import { GetOpenNeedsQuery } from '../../../needs/application/queries/get-open-needs.query';
import { GetDistributionOverviewQuery } from './get-distribution-overview.query';

// Read-model orchestrator: pulls each context's read query and overlays them. Holds no state.
@QueryHandler(GetDistributionOverviewQuery)
export class GetDistributionOverviewHandler
  implements IQueryHandler<GetDistributionOverviewQuery, DistributionOverview>
{
  constructor(private readonly queryBus: QueryBus) {}

  async execute(_query: GetDistributionOverviewQuery): Promise<DistributionOverview> {
    const [nodes, supply, demand] = await Promise.all([
      this.queryBus.execute<GetLocationsQuery, NodePoint[]>(new GetLocationsQuery()),
      this.queryBus.execute<GetSupplyOnHandQuery, SupplyPoint[]>(new GetSupplyOnHandQuery()),
      this.queryBus.execute<GetOpenNeedsQuery, DemandPoint[]>(new GetOpenNeedsQuery()),
    ]);
    return computeOverview(nodes, supply, demand);
  }
}
