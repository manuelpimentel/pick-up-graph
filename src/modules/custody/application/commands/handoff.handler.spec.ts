import { ReleaseParcelHandler } from './release-parcel.handler';
import { ReleaseParcelCommand } from './release-parcel.command';
import { AcceptHandoffHandler } from './accept-handoff.handler';
import { AcceptHandoffCommand } from './accept-handoff.command';
import { Parcel } from '../../domain/parcel.aggregate';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { CustodyStatus } from '../../domain/custody-status';
import { ParcelNotFoundException } from '../../domain/exceptions/parcel-not-found.exception';
import { HolderVerificationPort } from '../ports/holder-verification.port';
import { InMemoryParcels, fakePublisher } from '../../test-support/in-memory-parcels';

const gatewaySaying = (verified: boolean): HolderVerificationPort => ({
  isVerified: async () => verified,
});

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

describe('handoff handlers', () => {
  it('releases a parcel for handoff', async () => {
    const repo = new InMemoryParcels();
    const p = await inCustody(repo);
    await new ReleaseParcelHandler(repo, fakePublisher).execute(
      new ReleaseParcelCommand(p.locator.value),
    );
    expect((await repo.findById(p.id))!.status).toBe(CustodyStatus.AwaitingAcceptance);
  });

  it('accepts a handoff to a verified holder, transferring custody', async () => {
    const repo = new InMemoryParcels();
    const p = await inCustody(repo);
    await new ReleaseParcelHandler(repo, fakePublisher).execute(
      new ReleaseParcelCommand(p.locator.value),
    );

    await new AcceptHandoffHandler(repo, gatewaySaying(true), fakePublisher).execute(
      new AcceptHandoffCommand(p.locator.value, 'vol-2', 'loc-2'),
    );

    const saved = await repo.findById(p.id);
    expect(saved!.status).toBe(CustodyStatus.InCustody);
    expect(saved!.currentHolderId).toBe('vol-2');
    expect(saved!.hasUnverifiedCustody).toBe(false);
  });

  it('flags but does not block a handoff accepted by an unverified holder', async () => {
    const repo = new InMemoryParcels();
    const p = await inCustody(repo);
    await new ReleaseParcelHandler(repo, fakePublisher).execute(
      new ReleaseParcelCommand(p.locator.value),
    );

    await new AcceptHandoffHandler(repo, gatewaySaying(false), fakePublisher).execute(
      new AcceptHandoffCommand(p.locator.value, 'stranger', 'loc-2'),
    );

    const saved = await repo.findById(p.id);
    expect(saved!.currentHolderId).toBe('stranger');
    expect(saved!.hasUnverifiedCustody).toBe(true);
  });

  it('throws when releasing an unknown locator', async () => {
    const repo = new InMemoryParcels();
    await expect(
      new ReleaseParcelHandler(repo, fakePublisher).execute(new ReleaseParcelCommand('PCL-ZZZZ')),
    ).rejects.toThrow(ParcelNotFoundException);
  });
});
