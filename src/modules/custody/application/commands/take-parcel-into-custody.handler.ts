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
import { TakeParcelIntoCustodyCommand } from './take-parcel-into-custody.command';

@CommandHandler(TakeParcelIntoCustodyCommand)
export class TakeParcelIntoCustodyHandler
  implements ICommandHandler<TakeParcelIntoCustodyCommand>
{
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    @Inject(HOLDER_VERIFICATION_PORT) private readonly holders: HolderVerificationPort,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ locator, holderId, locationId }: TakeParcelIntoCustodyCommand): Promise<void> {
    const found = await this.repo.findByLocator(locator);
    if (!found) throw new ParcelNotFoundException(locator);

    const parcel = this.publisher.mergeObjectContext(found);
    parcel.takeIntoCustody(holderId, locationId);

    // Record reality, don't block it: flag custody by an unverified holder for the dashboard.
    if (!(await this.holders.isVerified(holderId))) {
      parcel.flagUnverifiedCustody(holderId);
    }

    await this.repo.save(parcel);
    parcel.commit();
  }
}
