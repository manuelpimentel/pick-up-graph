import { RegisterIntentListener } from './register-intent.listener';
import { RegisterVolunteerCommand } from '../commands/register-volunteer.command';
import { InboundMessageReceivedEvent } from '../../../../shared/whatsapp/inbound-message-received.event';

describe('RegisterIntentListener', () => {
  it('dispatches RegisterVolunteer when a user texts "registrar"', async () => {
    const executed: any[] = [];
    const bus = { execute: async (c: any) => void executed.push(c) } as any;
    const listener = new RegisterIntentListener(bus);

    await listener.handle(new InboundMessageReceivedEvent('58412', '  Registrar '));

    expect(executed).toHaveLength(1);
    expect(executed[0]).toBeInstanceOf(RegisterVolunteerCommand);
    expect(executed[0]).toMatchObject({ phone: '58412' });
  });

  it('ignores unrelated text', async () => {
    const executed: any[] = [];
    const bus = { execute: async (c: any) => void executed.push(c) } as any;
    const listener = new RegisterIntentListener(bus);

    await listener.handle(new InboundMessageReceivedEvent('58412', 'hola'));

    expect(executed).toHaveLength(0);
  });
});
