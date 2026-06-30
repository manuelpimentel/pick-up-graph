import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { DistributionOverview } from '../domain/overview';
import { GetDistributionOverviewQuery } from '../application/queries/get-distribution-overview.query';

// Read-only coordinator dashboard data: nodes with supply vs demand + nearest-match suggestions.
@Controller('distribution')
export class DistributionController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('overview')
  overview(): Promise<DistributionOverview> {
    return this.queryBus.execute(new GetDistributionOverviewQuery());
  }
}
