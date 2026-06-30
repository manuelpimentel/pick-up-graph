import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Volunteer } from '../../domain/volunteer.aggregate';
import {
  VOLUNTEER_REPOSITORY,
  VolunteerRepository,
} from '../../domain/ports/volunteer.repository';
import {
  IDENTITY_VERIFICATION_PORT,
  IdentityVerificationPort,
} from '../ports/identity-verification.port';
import { RegisterVolunteerCommand } from './register-volunteer.command';

@CommandHandler(RegisterVolunteerCommand)
export class RegisterVolunteerHandler implements ICommandHandler<RegisterVolunteerCommand> {
  constructor(
    @Inject(VOLUNTEER_REPOSITORY) private readonly repo: VolunteerRepository,
    @Inject(IDENTITY_VERIFICATION_PORT) private readonly idv: IdentityVerificationPort,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ phone }: RegisterVolunteerCommand): Promise<void> {
    const existing = await this.repo.findByPhone(phone);
    if (existing?.canHoldCustody) return; // already verified — nothing to do

    const volunteer = this.publisher.mergeObjectContext(existing ?? Volunteer.register(phone));
    const session = await this.idv.createSession(volunteer.id);
    volunteer.startVerification(session.sessionId, session.verificationUrl);

    await this.repo.save(volunteer);
    volunteer.commit(); // dispatches VerificationLinkIssuedEvent → WhatsApp listener
  }
}
