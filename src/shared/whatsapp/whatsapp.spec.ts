import { createHmac } from 'crypto';
import { verifySignature } from './signature';
import { parseInbound } from './inbound-message';
import { MessageRouter } from './message-router';
import { InboundMessageReceivedEvent } from './inbound-message-received.event';

describe('whatsapp gateway', () => {
  it('verifies a correct signature and rejects a tampered one', () => {
    const secret = 'shh';
    const body = Buffer.from('{"hello":"world"}');
    const good = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex');
    expect(verifySignature(secret, body, good)).toBe(true);
    expect(verifySignature(secret, body, good.slice(0, -1) + '0')).toBe(false);
    expect(verifySignature(secret, body, undefined)).toBe(false);
  });

  it('flattens text messages out of the Meta payload', () => {
    const payload = {
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  { from: '58412', id: 'wamid.1', type: 'text', text: { body: 'ping' } },
                ],
              },
            },
          ],
        },
      ],
    };
    const msgs = parseInbound(payload);
    expect(msgs).toEqual([{ from: '58412', messageId: 'wamid.1', type: 'text', text: 'ping' }]);
  });

  it('publishes an InboundMessageReceivedEvent for a text message', async () => {
    const published: any[] = [];
    const eventBus = { publish: (e: any) => published.push(e) } as any;
    const router = new MessageRouter(eventBus);

    await router.route({ from: '58412', messageId: 'a', type: 'text', text: 'registrar' });

    expect(published).toHaveLength(1);
    expect(published[0]).toBeInstanceOf(InboundMessageReceivedEvent);
    expect(published[0]).toMatchObject({ from: '58412', text: 'registrar' });
  });

  it('ignores non-text messages', async () => {
    const published: any[] = [];
    const eventBus = { publish: (e: any) => published.push(e) } as any;
    const router = new MessageRouter(eventBus);

    await router.route({ from: '58412', messageId: 'b', type: 'image', text: null });

    expect(published).toHaveLength(0);
  });
});
