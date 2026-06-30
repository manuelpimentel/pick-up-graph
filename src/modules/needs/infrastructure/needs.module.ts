import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NEED_REPOSITORY } from '../domain/ports/need.repository';
import { PostNeedHandler } from '../application/commands/post-need.handler';
import { MarkNeedFulfilledHandler } from '../application/commands/mark-need-fulfilled.handler';
import { GetOpenNeedsHandler } from '../application/queries/get-open-needs.handler';
import { NeedOrmEntity } from './persistence/need.orm-entity';
import { NeedRepositoryAdapter } from './persistence/need.repository.adapter';
import { NeedsController } from './needs.controller';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([NeedOrmEntity])],
  controllers: [NeedsController],
  providers: [
    PostNeedHandler,
    MarkNeedFulfilledHandler,
    GetOpenNeedsHandler,
    { provide: NEED_REPOSITORY, useClass: NeedRepositoryAdapter },
  ],
  // Exported so the distribution read-model can overlay open needs against supply.
  exports: [NEED_REPOSITORY],
})
export class NeedsModule {}
