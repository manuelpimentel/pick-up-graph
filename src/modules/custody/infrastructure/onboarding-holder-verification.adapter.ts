import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { HolderVerificationPort } from '../application/ports/holder-verification.port';
import { IsVolunteerVerifiedQuery } from '../../onboarding/application/queries/is-volunteer-verified.query';

// Anti-corruption adapter: translates custody's "is this holder verified?" into an onboarding query.
// The holder id is the volunteer's WhatsApp phone (the identifier custody records at intake/handoff).
@Injectable()
export class OnboardingHolderVerificationAdapter implements HolderVerificationPort {
  constructor(private readonly queryBus: QueryBus) {}

  isVerified(holderId: string): Promise<boolean> {
    return this.queryBus.execute(new IsVolunteerVerifiedQuery(holderId));
  }
}
