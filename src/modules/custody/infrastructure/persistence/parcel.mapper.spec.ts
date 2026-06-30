import { Parcel } from '../../domain/parcel.aggregate';
import { CustodyStatus } from '../../domain/custody-status';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { ParcelMapper } from './parcel.mapper';

describe('ParcelMapper', () => {
  it('round-trips a parcel (incl. manifest + custody state) through ORM', () => {
    const p = Parcel.declare(
      Manifest.create([
        ManifestLine.create(SupplyCategory.Water, 20, '500ml'),
        ManifestLine.create(SupplyCategory.Medicine, 3),
      ]),
      TraceabilityTier.Lot,
      'donor-1',
    );
    p.takeIntoCustody('vol-1', 'loc-1');
    p.recordContentCheck(
      'vol-1',
      [ManifestLine.create(SupplyCategory.Water, 10)],
      new Date('2026-06-29T09:00:00Z'),
    );
    p.flagUnverifiedCustody('vol-1');
    p.release(new Date('2026-06-29T10:00:00Z'));

    const back = ParcelMapper.toDomain(ParcelMapper.toOrm(p))!;

    expect(back.id).toBe(p.id);
    expect(back.locator.value).toBe(p.locator.value);
    expect(back.status).toBe(CustodyStatus.AwaitingAcceptance);
    expect(back.currentHolderId).toBe('vol-1');
    expect(back.hasUnverifiedCustody).toBe(true);
    expect(back.releasedAt).toEqual(new Date('2026-06-29T10:00:00Z'));
    expect(back.manifest.lines).toHaveLength(2);
    expect(back.manifest.lines[0].description).toBe('500ml');
    expect(back.donorId).toBe('donor-1');
    expect(back.contentChecks).toHaveLength(1);
    expect(back.contentChecks[0].matched).toBe(false);
    expect(back.contentChecks[0].at).toEqual(new Date('2026-06-29T09:00:00Z'));
    expect(back.getUncommittedEvents()).toHaveLength(0);
  });
});
