// Normalised view of an inbound WhatsApp message, flattened from Meta's webhook payload.
export interface InboundMessage {
  from: string; // sender's WhatsApp phone number (wa_id)
  messageId: string;
  type: string; // 'text' | 'image' | ...
  text: string | null; // body for text messages, null otherwise
}

// Meta nests messages under entry[].changes[].value.messages[]. Pull them out.
export function parseInbound(payload: any): InboundMessage[] {
  const out: InboundMessage[] = [];
  for (const entry of payload?.entry ?? []) {
    for (const change of entry?.changes ?? []) {
      for (const msg of change?.value?.messages ?? []) {
        out.push({
          from: msg.from,
          messageId: msg.id,
          type: msg.type,
          text: msg.type === 'text' ? (msg.text?.body ?? null) : null,
        });
      }
    }
  }
  return out;
}
