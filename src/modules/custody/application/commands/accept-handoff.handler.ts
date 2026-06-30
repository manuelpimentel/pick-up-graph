import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import {
  HOLDER_VERIFICATION_PORT,
  HolderVerificationPort,
} from '../ports/holder-verification.port';
import { AcceptHandoffCommand } from './accept-handoff.command';

@CommandHandler(AcceptHandoffCommand)
export class AcceptHandoffHandler implements ICommandHandler<AcceptHandoffCommand> {
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    @Inject(HOLDER_VERIFICATION_PORT) private readonly holders: HolderVerificationPort,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ locator, holderId, locationId }: AcceptHandoffCommand): Promise<void> {
    const found = await this.repo.findByLocator(locator);
    if (!found) throw new ParcelNotFoundException(locator);

    const parcel = this.publisher.mergeObjectContext(found);
    parcel.acceptHandoff(holderId, locationId);

    if (!(await this.holders.isVerified(holderId))) {
      parcel.flagUnverifiedCustody(holderId);
    }

    await this.repo.save(parcel);
    parcel.commit();
  }
}
