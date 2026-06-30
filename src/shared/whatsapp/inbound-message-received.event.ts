// Published for every inbound text message. Feature modules subscribe and claim the intents
// they own — keeps the gateway free of any knowledge about bounded contexts.
export class InboundMessageReceivedEvent {
  constructor(
    public readonly from: string,
    public readonly text: string,
  ) {}
}
