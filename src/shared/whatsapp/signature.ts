import { createHmac, timingSafeEqual } from 'crypto';

// Verify Meta's X-Hub-Signature-256 header (HMAC-SHA256 of the raw body with the app secret).
// Trust boundary: never process a webhook that fails this.
export function verifySignature(
  appSecret: string,
  rawBody: Buffer,
  header?: string,
): boolean {
  if (!header?.startsWith('sha256=')) return false;
  const expected = createHmac('sha256', appSecret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(header.slice('sha256='.length));
  return a.length === b.length && timingSafeEqual(a, b);
}
