import { Injectable } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { InboundMessage } from './inbound-message';
import { InboundMessageReceivedEvent } from './inbound-message-received.event';

// Publishes every inbound text as a domain event. Feature modules subscribe and act on the
// intents they own — the gateway stays ignorant of bounded contexts.
@Injectable()
export class MessageRouter {
  constructor(private readonly eventBus: EventBus) {}

  async route(msg: InboundMessage): Promise<void> {
    if (msg.text === null) return; // ignore non-text (media handled in later slices)
    this.eventBus.publish(new InboundMessageReceivedEvent(msg.from, msg.text));
  }
}
