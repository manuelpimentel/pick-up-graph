import { Inject } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { VerificationLinkIssuedEvent } from '../../domain/events/verification-link-issued.event';
import { WHATSAPP_PORT, WhatsAppPort } from '../../../../shared/whatsapp/whatsapp.port';

@EventsHandler(VerificationLinkIssuedEvent)
export class VerificationLinkIssuedListener
  implements IEventHandler<VerificationLinkIssuedEvent>
{
  constructor(@Inject(WHATSAPP_PORT) private readonly wa: WhatsAppPort) {}

  async handle(event: VerificationLinkIssuedEvent): Promise<void> {
    await this.wa.sendText(
      event.phone,
      `Para completar tu registro como voluntario, verifica tu identidad aquí: ${event.verificationUrl}`,
    );
  }
}
