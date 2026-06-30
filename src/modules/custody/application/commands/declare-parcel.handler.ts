import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { DeclareParcelCommand } from './declare-parcel.command';

export interface DeclareParcelResult {
  id: string;
  locator: string;
}

@CommandHandler(DeclareParcelCommand)
export class DeclareParcelHandler
  implements ICommandHandler<DeclareParcelCommand, DeclareParcelResult>
{
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ lines, tier, donorId }: DeclareParcelCommand): Promise<DeclareParcelResult> {
    const manifest = Manifest.create(
      lines.map((l) => ManifestLine.create(l.category, l.quantity, l.description)),
    );
    const parcel = this.publisher.mergeObjectContext(
      Parcel.declare(manifest, tier, donorId),
    );

    await this.repo.save(parcel);
    parcel.commit();
    return { id: parcel.id, locator: parcel.locator.value };
  }
}
