import { RecordContentCheckHandler } from './record-content-check.handler';
import { RecordContentCheckCommand } from './record-content-check.command';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { InMemoryParcels, fakePublisher } from '../../test-support/in-memory-parcels';

const inCustody = async (repo: InMemoryParcels) => {
  const p = Parcel.declare(
    Manifest.create([ManifestLine.create(SupplyCategory.Water, 20)]),
    TraceabilityTier.Lot,
    null,
  );
  p.takeIntoCustody('vol-1', 'loc-1');
  await repo.save(p);
  return p;
};

describe('RecordContentCheckHandler', () => {
  it('records a mismatch when the actual contents differ from declared', async () => {
    const repo = new InMemoryParcels();
    const p = await inCustody(repo);
    const handler = new RecordContentCheckHandler(repo, fakePublisher);

    await handler.execute(
      new RecordContentCheckCommand(p.locator.value, 'vol-1', [
        { category: SupplyCategory.Water, quantity: 8 },
      ]),
    );

    const saved = await repo.findById(p.id);
    expect(saved!.contentChecks).toHaveLength(1);
    expect(saved!.contentChecks[0].matched).toBe(false);
  });

  it('throws when the locator is unknown', async () => {
    const repo = new InMemoryParcels();
    const handler = new RecordContentCheckHandler(repo, fakePublisher);

    await expect(
      handler.execute(
        new RecordContentCheckCommand('PCL-ZZZZ', 'vol-1', [
          { category: SupplyCategory.Water, quantity: 8 },
        ]),
      ),
    ).rejects.toThrow(ParcelNotFoundException);
  });
});
