import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsAppPort } from './whatsapp.port';

// Outbound adapter for Meta's WhatsApp Cloud API. Uses global fetch (Node 18+).
@Injectable()
export class MetaWhatsAppAdapter implements WhatsAppPort {
  private readonly logger = new Logger(MetaWhatsAppAdapter.name);

  constructor(private readonly config: ConfigService) {}

  async sendText(to: string, body: string): Promise<void> {
    const phoneId = this.config.get<string>('WHATSAPP_PHONE_NUMBER_ID');
    const token = this.config.get<string>('WHATSAPP_ACCESS_TOKEN');
    const base = this.config.get<string>('WHATSAPP_BASE_URL') ?? 'https://graph.facebook.com';
    const version = this.config.get<string>('WHATSAPP_VERSION') ?? 'v21.0';

    // Values may carry stray slashes (e.g. base ends with '/', version is 'v25.0/') — trim and join.
    const url = [
      base.replace(/\/+$/, ''),
      version.replace(/^\/+|\/+$/g, ''),
      phoneId,
      'messages',
    ].join('/');

    const res = await fetch(
      url,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body },
        }),
      },
    );

    if (!res.ok) {
      // ponytail: log-and-swallow; add retry/dead-letter only if delivery loss bites.
      this.logger.error(`WhatsApp send failed ${res.status}: ${await res.text()}`);
    }
  }
}
