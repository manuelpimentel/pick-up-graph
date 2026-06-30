import { createHmac, timingSafeEqual } from 'crypto';

const MAX_SKEW_SECONDS = 300; // reject replays older/newer than 5 minutes

// Whole-number floats (1.0) -> integers (1), recursively. Mirrors didit's server canonicalisation.
function shortenFloats(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shortenFloats);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, shortenFloats(x)]),
    );
  }
  if (typeof v === 'number' && !Number.isInteger(v) && v % 1 === 0) return Math.trunc(v);
  return v;
}

// Recursive lexicographic key sort (array order preserved).
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') {
    return Object.keys(v as object)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortKeys((v as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return v;
}

// Verify didit's X-Signature-V2 (HMAC-SHA256 over the canonical JSON) plus X-Timestamp freshness.
// Canonical form survives any JSON middleware re-encoding, so we work from the parsed body.
// Trust boundary: never act on a webhook that fails this.
export function verifyDiditSignatureV2(
  secret: string,
  body: unknown,
  signature: string | undefined,
  timestamp: string | undefined,
  now: number = Math.floor(Date.now() / 1000),
): boolean {
  if (!signature || !timestamp) return false;

  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > MAX_SKEW_SECONDS) return false;

  const canonical = JSON.stringify(sortKeys(shortenFloats(body)));
  const expected = createHmac('sha256', secret).update(canonical, 'utf8').digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
