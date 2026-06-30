import { Manifest } from './manifest';
import { ManifestLine } from './manifest-line';
import { SupplyCategory } from './supply-category';
import { EmptyManifestException } from '../exceptions/empty-manifest.exception';

describe('Manifest', () => {
  it('holds declared lines', () => {
    const m = Manifest.create([
      ManifestLine.create(SupplyCategory.Water, 20, '500ml bottles'),
      ManifestLine.create(SupplyCategory.Food, 5),
    ]);
    expect(m.lines).toHaveLength(2);
    expect(m.lines[0].category).toBe(SupplyCategory.Water);
    expect(m.lines[0].quantity).toBe(20);
  });

  it('rejects an empty manifest', () => {
    expect(() => Manifest.create([])).toThrow(EmptyManifestException);
  });

  it('rejects a line with non-positive quantity', () => {
    expect(() => ManifestLine.create(SupplyCategory.Food, 0)).toThrow();
  });
});
