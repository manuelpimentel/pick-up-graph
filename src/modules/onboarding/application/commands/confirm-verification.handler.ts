import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import {
  VOLUNTEER_REPOSITORY,
  VolunteerRepository,
} from '../../domain/ports/volunteer.repository';
import { VerificationStatus } from '../../domain/verification-status';
import { ConfirmVerificationCommand } from './confirm-verification.command';

@CommandHandler(ConfirmVerificationCommand)
export class ConfirmVerificationHandler implements ICommandHandler<ConfirmVerificationCommand> {
  constructor(
    @Inject(VOLUNTEER_REPOSITORY) private readonly repo: VolunteerRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ sessionId, status }: ConfirmVerificationCommand): Promise<void> {
    const found = await this.repo.findBySessionId(sessionId);
    if (!found) return; // unknown session — ignore

    // Idempotent against didit retries: only an in-progress verification can settle.
    if (found.status !== VerificationStatus.InProgress) return;

    const volunteer = this.publisher.mergeObjectContext(found);
    if (status === 'Approved') {
      volunteer.markVerified();
    } else if (status === 'Declined') {
      volunteer.markDeclined();
    } else {
      return; // Abandoned / Expired / In Review / ... — non-terminal, await the next webhook
    }

    await this.repo.save(volunteer);
    volunteer.commit();
  }
}
