import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { NEED_REPOSITORY, NeedRepository } from '../../domain/ports/need.repository';
import { GetOpenNeedsQuery, OpenNeedView } from './get-open-needs.query';

@QueryHandler(GetOpenNeedsQuery)
export class GetOpenNeedsHandler implements IQueryHandler<GetOpenNeedsQuery, OpenNeedView[]> {
  constructor(@Inject(NEED_REPOSITORY) private readonly repo: NeedRepository) {}

  async execute(_query: GetOpenNeedsQuery): Promise<OpenNeedView[]> {
    const needs = await this.repo.findOpen();
    return needs.map((n) => ({
      locationId: n.institutionLocationId,
      category: n.category,
      quantity: n.quantity,
      urgency: n.urgency,
    }));
  }
}
