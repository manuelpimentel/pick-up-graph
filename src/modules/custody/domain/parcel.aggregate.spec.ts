import { Parcel } from './parcel.aggregate';
import { CustodyStatus } from './custody-status';
import { TraceabilityTier } from './value-objects/traceability-tier';
import { Manifest } from './value-objects/manifest';
import { ManifestLine } from './value-objects/manifest-line';
import { SupplyCategory } from './value-objects/supply-category';
import { ParcelDeclaredEvent } from './events/parcel-declared.event';
import { ParcelTakenIntoCustodyEvent } from './events/parcel-taken-into-custody.event';
import { ParcelReleasedEvent } from './events/parcel-released.event';
import { ParcelHandoffAcceptedEvent } from './events/parcel-handoff-accepted.event';
import { ParcelUnverifiedCustodyEvent } from './events/parcel-unverified-custody.event';
import { ParcelReceivedEvent } from './events/parcel-received.event';
import { ParcelContentCheckedEvent } from './events/parcel-content-checked.event';
import { InvalidItemTierException } from './exceptions/invalid-item-tier.exception';
import { InvalidCustodyTransitionException } from './exceptions/invalid-custody-transition.exception';

const lotManifest = () =>
  Manifest.create([
    ManifestLine.create(SupplyCategory.Water, 20),
    ManifestLine.create(SupplyCategory.Food, 5),
  ]);

const inCustodyParcel = () => {
  const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
  p.takeIntoCustody('vol-1', 'loc-1');
  p.commit();
  return p;
};

describe('Parcel', () => {
  it('is declared as DECLARED with a generated locator', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, 'donor-1');
    expect(p.status).toBe(CustodyStatus.Declared);
    expect(p.locator.value).toMatch(/^PCL-/);
    expect(p.donorId).toBe('donor-1');
    expect(p.getUncommittedEvents()[0]).toBeInstanceOf(ParcelDeclaredEvent);
  });

  it('allows an item-tier parcel only with a single unit', () => {
    const single = Manifest.create([ManifestLine.create(SupplyCategory.Medicine, 1, 'insulin')]);
    expect(() => Parcel.declare(single, TraceabilityTier.Item, null)).not.toThrow();

    expect(() => Parcel.declare(lotManifest(), TraceabilityTier.Item, null)).toThrow(
      InvalidItemTierException,
    );
  });

  it('takes into custody, recording holder and location', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
    p.commit();
    p.takeIntoCustody('vol-1', 'loc-1');

    expect(p.status).toBe(CustodyStatus.InCustody);
    expect(p.currentHolderId).toBe('vol-1');
    expect(p.currentLocationId).toBe('loc-1');
    expect(p.getUncommittedEvents()[0]).toBeInstanceOf(ParcelTakenIntoCustodyEvent);
  });

  it('cannot be taken into custody twice', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
    p.takeIntoCustody('vol-1', 'loc-1');
    expect(() => p.takeIntoCustody('vol-2', 'loc-2')).toThrow(
      InvalidCustodyTransitionException,
    );
  });

  it('releases for handoff, staying with the releaser until accepted', () => {
    const p = inCustodyParcel();
    p.release(new Date('2026-06-29T10:00:00Z'));

    expect(p.status).toBe(CustodyStatus.AwaitingAcceptance);
    expect(p.currentHolderId).toBe('vol-1'); // releaser accountable until accepted
    expect(p.getUncommittedEvents()[0]).toBeInstanceOf(ParcelReleasedEvent);
  });

  it('completes a handoff on acceptance, transferring holder and location', () => {
    const p = inCustodyParcel();
    p.release(new Date('2026-06-29T10:00:00Z'));
    p.commit();
    p.acceptHandoff('vol-2', 'loc-2');

    expect(p.status).toBe(CustodyStatus.InCustody);
    expect(p.currentHolderId).toBe('vol-2');
    expect(p.currentLocationId).toBe('loc-2');
    expect(p.getUncommittedEvents()[0]).toBeInstanceOf(ParcelHandoffAcceptedEvent);
  });

  it('cannot release unless in custody', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
    expect(() => p.release(new Date())).toThrow(InvalidCustodyTransitionException);
  });

  it('cannot accept a handoff that was never released', () => {
    const p = inCustodyParcel();
    expect(() => p.acceptHandoff('vol-2', 'loc-2')).toThrow(
      InvalidCustodyTransitionException,
    );
  });

  it('flags a stale handoff once the acceptance window passes', () => {
    const p = inCustodyParcel();
    p.release(new Date('2026-06-29T10:00:00Z'));

    const within = new Date('2026-06-29T10:30:00Z');
    const after = new Date('2026-06-29T13:00:00Z');
    const twoHours = 2 * 60 * 60 * 1000;
    expect(p.isHandoffStale(within, twoHours)).toBe(false);
    expect(p.isHandoffStale(after, twoHours)).toBe(true);
  });

  it('is not stale when not awaiting acceptance', () => {
    const p = inCustodyParcel();
    expect(p.isHandoffStale(new Date(), 0)).toBe(false);
  });

  it('flags custody by an unverified holder without blocking it', () => {
    const p = inCustodyParcel();
    p.flagUnverifiedCustody('vol-1');

    expect(p.hasUnverifiedCustody).toBe(true);
    expect(p.status).toBe(CustodyStatus.InCustody); // not blocked
    expect(p.getUncommittedEvents()[0]).toBeInstanceOf(ParcelUnverifiedCustodyEvent);
  });

  it('confirms receipt at a destination institution, closing the chain', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, 'donor-1');
    p.takeIntoCustody('vol-1', 'loc-1');
    p.commit();
    p.confirmReceipt('staff-1', 'hospital-1');

    expect(p.status).toBe(CustodyStatus.Received);
    expect(p.currentHolderId).toBe('staff-1');
    expect(p.currentLocationId).toBe('hospital-1');
    const event = p.getUncommittedEvents()[0] as ParcelReceivedEvent;
    expect(event).toBeInstanceOf(ParcelReceivedEvent);
    expect(event.donorId).toBe('donor-1');
    expect(event.locator).toBe(p.locator.value);
  });

  it('can confirm receipt directly from a released (awaiting-acceptance) state', () => {
    const p = inCustodyParcel();
    p.release(new Date());
    p.confirmReceipt('staff-1', 'hospital-1');
    expect(p.status).toBe(CustodyStatus.Received);
  });

  it('cannot confirm receipt of a parcel never taken into custody', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
    expect(() => p.confirmReceipt('staff-1', 'hospital-1')).toThrow(
      InvalidCustodyTransitionException,
    );
  });

  it('is terminal — cannot be released after receipt', () => {
    const p = inCustodyParcel();
    p.confirmReceipt('staff-1', 'hospital-1');
    expect(() => p.release(new Date())).toThrow(InvalidCustodyTransitionException);
  });

  it('records a content check that matches the declared manifest', () => {
    const p = inCustodyParcel(); // declared: Water 20, Food 5
    p.recordContentCheck(
      'vol-1',
      [ManifestLine.create(SupplyCategory.Food, 5), ManifestLine.create(SupplyCategory.Water, 20)],
      new Date(),
    );

    expect(p.contentChecks).toHaveLength(1);
    expect(p.contentChecks[0].matched).toBe(true);
    const event = p.getUncommittedEvents()[0] as ParcelContentCheckedEvent;
    expect(event).toBeInstanceOf(ParcelContentCheckedEvent);
    expect(event.matched).toBe(true);
  });

  it('flags a content check whose actual contents differ from declared', () => {
    const p = inCustodyParcel();
    p.recordContentCheck('vol-1', [ManifestLine.create(SupplyCategory.Water, 10)], new Date());
    expect(p.contentChecks[0].matched).toBe(false);
  });

  it('cannot content-check a parcel that is still only declared', () => {
    const p = Parcel.declare(lotManifest(), TraceabilityTier.Lot, null);
    expect(() =>
      p.recordContentCheck('vol-1', [ManifestLine.create(SupplyCategory.Water, 20)], new Date()),
    ).toThrow(InvalidCustodyTransitionException);
  });
});
