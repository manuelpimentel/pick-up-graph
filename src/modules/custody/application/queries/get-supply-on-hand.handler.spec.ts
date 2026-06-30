import { GetSupplyOnHandHandler } from './get-supply-on-hand.handler';
import { GetSupplyOnHandQuery } from './get-supply-on-hand.query';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../../../shared/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { InMemoryParcels } from '../../test-support/in-memory-parcels';

const atLocation = async (repo: InMemoryParcels, locationId: string, lines: ManifestLine[]) => {
  const p = Parcel.declare(Manifest.create(lines), TraceabilityTier.Lot, null);
  p.takeIntoCustody('vol-1', locationId);
  await repo.save(p);
  return p;
};

describe('GetSupplyOnHandHandler', () => {
  it('aggregates in-custody manifest units by location and category', async () => {
    const repo = new InMemoryParcels();
    await atLocation(repo, 'loc-1', [ManifestLine.create(SupplyCategory.Water, 20)]);
    await atLocation(repo, 'loc-1', [
      ManifestLine.create(SupplyCategory.Water, 10),
      ManifestLine.create(SupplyCategory.Food, 5),
    ]);
    // A declared-but-not-yet-received parcel must NOT count as supply on hand.
    await repo.save(
      Parcel.declare(
        Manifest.create([ManifestLine.create(SupplyCategory.Water, 999)]),
        TraceabilityTier.Lot,
        null,
      ),
    );

    const result = await new GetSupplyOnHandHandler(repo).execute(new GetSupplyOnHandQuery());

    expect(result).toContainEqual({ locationId: 'loc-1', category: SupplyCategory.Water, units: 30 });
    expect(result).toContainEqual({ locationId: 'loc-1', category: SupplyCategory.Food, units: 5 });
    expect(result.reduce((s, r) => s + r.units, 0)).toBe(35); // 999 excluded
  });
});
