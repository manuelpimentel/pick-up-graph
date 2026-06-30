import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import {
  PARCEL_REPOSITORY,
  ParcelRepository,
} from '../../domain/ports/parcel.repository';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { ConfirmReceiptCommand } from './confirm-receipt.command';

@CommandHandler(ConfirmReceiptCommand)
export class ConfirmReceiptHandler implements ICommandHandler<ConfirmReceiptCommand> {
  constructor(
    @Inject(PARCEL_REPOSITORY) private readonly repo: ParcelRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({
    locator,
    receiverId,
    institutionLocationId,
  }: ConfirmReceiptCommand): Promise<void> {
    const found = await this.repo.findByLocator(locator);
    if (!found) throw new ParcelNotFoundException(locator);

    const parcel = this.publisher.mergeObjectContext(found);
    parcel.confirmReceipt(receiverId, institutionLocationId);

    await this.repo.save(parcel);
    parcel.commit(); // dispatches ParcelReceivedEvent → donor notification listener
  }
}
