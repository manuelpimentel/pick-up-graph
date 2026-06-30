import { Inject } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { ParcelReceivedEvent } from '../../domain/events/parcel-received.event';
import { WHATSAPP_PORT, WhatsAppPort } from '../../../../shared/whatsapp/whatsapp.port';

// Closes the transparency loop: tell the donor their donation reached its destination.
@EventsHandler(ParcelReceivedEvent)
export class NotifyDonorOnReceiptListener implements IEventHandler<ParcelReceivedEvent> {
  constructor(@Inject(WHATSAPP_PORT) private readonly wa: WhatsAppPort) {}

  async handle(event: ParcelReceivedEvent): Promise<void> {
    if (!event.donorId) return; // anonymous donation — nobody to notify
    await this.wa.sendText(
      event.donorId,
      `¡Buenas noticias! Tu donación ${event.locator} fue recibida en su destino. Gracias por ayudar. 🙏`,
    );
  }
}
