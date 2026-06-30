import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  VOLUNTEER_REPOSITORY,
  VolunteerRepository,
} from '../../domain/ports/volunteer.repository';
import { IsVolunteerVerifiedQuery } from './is-volunteer-verified.query';

@QueryHandler(IsVolunteerVerifiedQuery)
export class IsVolunteerVerifiedHandler
  implements IQueryHandler<IsVolunteerVerifiedQuery, boolean>
{
  constructor(
    @Inject(VOLUNTEER_REPOSITORY) private readonly repo: VolunteerRepository,
  ) {}

  async execute({ phone }: IsVolunteerVerifiedQuery): Promise<boolean> {
    const volunteer = await this.repo.findByPhone(phone);
    return volunteer?.canHoldCustody ?? false;
  }
}
