import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { GetDistributionOverviewHandler } from '../application/queries/get-distribution-overview.handler';
import { DistributionController } from './distribution.controller';

// Pure read model. Reads the other contexts via the global QueryBus — no DB of its own.
@Module({
  imports: [CqrsModule],
  controllers: [DistributionController],
  providers: [GetDistributionOverviewHandler],
})
export class DistributionModule {}
