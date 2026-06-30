import { ManifestLine } from './manifest-line';
import { EmptyManifestException } from '../exceptions/empty-manifest.exception';

export class Manifest {
  private constructor(private readonly _lines: ManifestLine[]) {}

  static create(lines: ManifestLine[]): Manifest {
    if (lines.length === 0) throw new EmptyManifestException();
    return new Manifest(lines);
  }

  static reconstruct(lines: ManifestLine[]): Manifest {
    return new Manifest(lines);
  }

  get lines(): ManifestLine[] {
    return [...this._lines];
  }

  get totalUnits(): number {
    return this._lines.reduce((sum, l) => sum + l.quantity, 0);
  }
}
