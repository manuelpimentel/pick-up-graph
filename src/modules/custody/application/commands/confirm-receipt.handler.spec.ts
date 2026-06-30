import { ConfirmReceiptHandler } from './confirm-receipt.handler';
import { ConfirmReceiptCommand } from './confirm-receipt.command';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { CustodyStatus } from '../../domain/custody-status';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { InMemoryParcels, fakePublisher } from '../../test-support/in-memory-parcels';

describe('ConfirmReceiptHandler', () => {
  it('closes the chain when an institution confirms receipt', async () => {
    const repo = new InMemoryParcels();
    const p = Parcel.declare(
      Manifest.create([ManifestLine.create(SupplyCategory.Water, 20)]),
      TraceabilityTier.Lot,
      'donor-1',
    );
    p.takeIntoCustody('vol-1', 'loc-1');
    await repo.save(p);

    await new ConfirmReceiptHandler(repo, fakePublisher).execute(
      new ConfirmReceiptCommand(p.locator.value, 'staff-1', 'hospital-1'),
    );

    const saved = await repo.findById(p.id);
    expect(saved!.status).toBe(CustodyStatus.Received);
    expect(saved!.currentLocationId).toBe('hospital-1');
  });

  it('throws when the locator is unknown', async () => {
    const repo = new InMemoryParcels();
    await expect(
      new ConfirmReceiptHandler(repo, fakePublisher).execute(
        new ConfirmReceiptCommand('PCL-ZZZZ', 'staff-1', 'hospital-1'),
      ),
    ).rejects.toThrow(ParcelNotFoundException);
  });
});
