import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { RecordContentCheckCommand } from './record-content-check.command';

@CommandHandler(RecordContentCheckCommand)
export class RecordContentCheckHandler
  implements ICommandHandler<RecordContentCheckCommand>
{
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ locator, checkerId, actualLines }: RecordContentCheckCommand): Promise<void> {
    const found = await this.repo.findByLocator(locator);
    if (!found) throw new ParcelNotFoundException(locator);

    const parcel = this.publisher.mergeObjectContext(found);
    parcel.recordContentCheck(
      checkerId,
      actualLines.map((l) => ManifestLine.create(l.category, l.quantity, l.description)),
      new Date(),
    );

    await this.repo.save(parcel);
    parcel.commit();
  }
}
