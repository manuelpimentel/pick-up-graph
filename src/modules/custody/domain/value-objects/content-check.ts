import { ManifestLine } from './manifest-line';

// A volunteer's inspection of a parcel's real contents vs what was declared.
// matched is computed by the aggregate (which knows the declared manifest).
export class ContentCheck {
  private constructor(
    private readonly _checkerId: string,
    private readonly _at: Date,
    private readonly _actualLines: ManifestLine[],
    private readonly _matched: boolean,
  ) {}

  static record(
    checkerId: string,
    at: Date,
    actualLines: ManifestLine[],
    matched: boolean,
  ): ContentCheck {
    return new ContentCheck(checkerId, at, actualLines, matched);
  }

  static reconstruct(
    checkerId: string,
    at: Date,
    actualLines: ManifestLine[],
    matched: boolean,
  ): ContentCheck {
    return new ContentCheck(checkerId, at, actualLines, matched);
  }

  get checkerId(): string {
    return this._checkerId;
  }
  get at(): Date {
    return this._at;
  }
  get actualLines(): ManifestLine[] {
    return [...this._actualLines];
  }
  get matched(): boolean {
    return this._matched;
  }
}
