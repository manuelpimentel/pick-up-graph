import { randomInt } from 'crypto';

// Unambiguous alphabet (no I, O, 0, 1) so codes are easy to read off a box or type into chat.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class Locator {
  private constructor(private readonly _value: string) {}

  static generate(): Locator {
    let code = '';
    for (let i = 0; i < 4; i++) code += ALPHABET[randomInt(ALPHABET.length)];
    return new Locator(`PCL-${code}`);
  }

  static reconstruct(value: string): Locator {
    return new Locator(value);
  }

  get value(): string {
    return this._value;
  }
}
