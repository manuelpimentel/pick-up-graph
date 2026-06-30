import { TakeParcelIntoCustodyHandler } from './take-parcel-into-custody.handler';
import { TakeParcelIntoCustodyCommand } from './take-parcel-into-custody.command';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { CustodyStatus } from '../../domain/custody-status';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { HolderVerificationPort } from '../ports/holder-verification.port';
import { InMemoryParcels, fakePublisher } from '../../test-support/in-memory-parcels';

const declaredParcel = async (repo: InMemoryParcels) => {
  const p = Parcel.declare(
    Manifest.create([ManifestLine.create(SupplyCategory.Water, 20)]),
    TraceabilityTier.Lot,
    null,
  );
  await repo.save(p);
  return p;
};

const gatewaySaying = (verified: boolean): HolderVerificationPort => ({
  isVerified: async () => verified,
});

describe('TakeParcelIntoCustodyHandler', () => {
  it('records intake by locator for a verified holder, with no anomaly', async () => {
    const repo = new InMemoryParcels();
    const p = await declaredParcel(repo);
    const handler = new TakeParcelIntoCustodyHandler(repo, gatewaySaying(true), fakePublisher);

    await handler.execute(new TakeParcelIntoCustodyCommand(p.locator.value, 'vol-1', 'loc-1'));

    const saved = await repo.findById(p.id);
    expect(saved!.status).toBe(CustodyStatus.InCustody);
    expect(saved!.currentHolderId).toBe('vol-1');
    expect(saved!.hasUnverifiedCustody).toBe(false);
  });

  it('still records intake but flags it when the holder is not verified', async () => {
    const repo = new InMemoryParcels();
    const p = await declaredParcel(repo);
    const handler = new TakeParcelIntoCustodyHandler(repo, gatewaySaying(false), fakePublisher);

    await handler.execute(new TakeParcelIntoCustodyCommand(p.locator.value, 'stranger', 'loc-1'));

    const saved = await repo.findById(p.id);
    expect(saved!.status).toBe(CustodyStatus.InCustody); // flow not blocked
    expect(saved!.hasUnverifiedCustody).toBe(true);
  });

  it('throws when the locator is unknown', async () => {
    const repo = new InMemoryParcels();
    const handler = new TakeParcelIntoCustodyHandler(repo, gatewaySaying(true), fakePublisher);

    await expect(
      handler.execute(new TakeParcelIntoCustodyCommand('PCL-ZZZZ', 'vol-1', 'loc-1')),
    ).rejects.toThrow(ParcelNotFoundException);
  });
});
