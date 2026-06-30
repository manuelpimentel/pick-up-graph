import { createHmac } from 'crypto';
import { verifyDiditSignatureV2 } from './didit-signature';

// Reproduce didit's canonicalisation: sort keys, then HMAC the serialised form.
const sortKeys = (v: any): any =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? Object.keys(v)
        .sort()
        .reduce((a, k) => ({ ...a, [k]: sortKeys(v[k]) }), {})
    : v;
const sign = (secret: string, body: object) =>
  createHmac('sha256', secret).update(JSON.stringify(sortKeys(body)), 'utf8').digest('hex');

describe('verifyDiditSignatureV2', () => {
  const secret = 'whsec';
  const now = 1_000_000;
  const body = { session_id: 's', status: 'Approved', vendor_data: 'vol-1' };

  it('accepts a correct V2 signature with a fresh timestamp', () => {
    expect(verifyDiditSignatureV2(secret, body, sign(secret, body), String(now), now)).toBe(true);
  });

  it('accepts regardless of incoming key order (canonical re-serialisation)', () => {
    const reordered = { vendor_data: 'vol-1', status: 'Approved', session_id: 's' };
    expect(
      verifyDiditSignatureV2(secret, reordered, sign(secret, body), String(now), now),
    ).toBe(true);
  });

  it('rejects a tampered signature', () => {
    expect(verifyDiditSignatureV2(secret, body, 'deadbeef', String(now), now)).toBe(false);
  });

  it('rejects a stale timestamp', () => {
    expect(
      verifyDiditSignatureV2(secret, body, sign(secret, body), String(now - 301), now),
    ).toBe(false);
  });

  it('rejects missing signature or timestamp', () => {
    expect(verifyDiditSignatureV2(secret, body, undefined, String(now), now)).toBe(false);
    expect(verifyDiditSignatureV2(secret, body, sign(secret, body), undefined, now)).toBe(false);
  });
});
