import { NotifyDonorOnReceiptListener } from './notify-donor-on-receipt.listener';
import { ParcelReceivedEvent } from '../../domain/events/parcel-received.event';
import { WhatsAppPort } from '../../../../shared/whatsapp/whatsapp.port';

describe('NotifyDonorOnReceiptListener', () => {
  it('messages the donor when their parcel is received', async () => {
    const sent: Array<[string, string]> = [];
    const wa: WhatsAppPort = { sendText: async (to, body) => void sent.push([to, body]) };
    const listener = new NotifyDonorOnReceiptListener(wa);

    await listener.handle(
      new ParcelReceivedEvent('p1', 'PCL-7Q3X', 'donor-phone', 'hospital-1', 'staff-1'),
    );

    expect(sent).toHaveLength(1);
    expect(sent[0][0]).toBe('donor-phone');
    expect(sent[0][1]).toContain('PCL-7Q3X');
  });

  it('does nothing for an anonymous donation', async () => {
    const sent: unknown[] = [];
    const wa: WhatsAppPort = { sendText: async () => void sent.push(1) };
    const listener = new NotifyDonorOnReceiptListener(wa);

    await listener.handle(new ParcelReceivedEvent('p1', 'PCL-7Q3X', null, 'hospital-1', 'staff-1'));

    expect(sent).toHaveLength(0);
  });
});
