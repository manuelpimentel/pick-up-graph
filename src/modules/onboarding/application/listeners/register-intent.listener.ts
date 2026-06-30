import { EventsHandler, IEventHandler, CommandBus } from '@nestjs/cqrs';
import { InboundMessageReceivedEvent } from '../../../../shared/whatsapp/inbound-message-received.event';
import { RegisterVolunteerCommand } from '../commands/register-volunteer.command';

// Onboarding's claim on the inbound WhatsApp stream: the "registrar" keyword starts KYC.
@EventsHandler(InboundMessageReceivedEvent)
export class RegisterIntentListener implements IEventHandler<InboundMessageReceivedEvent> {
  constructor(private readonly commandBus: CommandBus) {}

  async handle(event: InboundMessageReceivedEvent): Promise<void> {
    if (event.text.trim().toLowerCase() !== 'registrar') return;
    await this.commandBus.execute(new RegisterVolunteerCommand(event.from));
  }
}
