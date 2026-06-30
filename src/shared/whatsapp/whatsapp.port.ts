export const WHATSAPP_PORT = Symbol('WhatsAppPort');

// Outbound channel. Field actors only ever receive messages this way.
export interface WhatsAppPort {
  sendText(to: string, body: string): Promise<void>;
}
