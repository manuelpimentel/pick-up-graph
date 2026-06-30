import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { ReleaseParcelCommand } from './release-parcel.command';

@CommandHandler(ReleaseParcelCommand)
export class ReleaseParcelHandler implements ICommandHandler<ReleaseParcelCommand> {
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ locator }: ReleaseParcelCommand): Promise<void> {
    const found = await this.repo.findByLocator(locator);
    if (!found) throw new ParcelNotFoundException(locator);

    const parcel = this.publisher.mergeObjectContext(found);
    parcel.release(new Date());

    await this.repo.save(parcel);
    parcel.commit();
  }
}
