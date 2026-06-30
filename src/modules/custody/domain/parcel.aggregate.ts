import { AggregateRoot } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { CustodyStatus } from './custody-status';
import { Locator } from './value-objects/locator';
import { Manifest } from './value-objects/manifest';
import { TraceabilityTier } from './value-objects/traceability-tier';
import { ParcelDeclaredEvent } from './events/parcel-declared.event';
import { ParcelTakenIntoCustodyEvent } from './events/parcel-taken-into-custody.event';
import { ParcelReleasedEvent } from './events/parcel-released.event';
import { ParcelHandoffAcceptedEvent } from './events/parcel-handoff-accepted.event';
import { ParcelUnverifiedCustodyEvent } from './events/parcel-unverified-custody.event';
import { ParcelReceivedEvent } from './events/parcel-received.event';
import { ParcelContentCheckedEvent } from './events/parcel-content-checked.event';
import { ContentCheck } from './value-objects/content-check';
import { ManifestLine } from './value-objects/manifest-line';
import { SupplyCategory } from './value-objects/supply-category';
import { InvalidItemTierException } from './exceptions/invalid-item-tier.exception';
import { InvalidCustodyTransitionException } from './exceptions/invalid-custody-transition.exception';

export class Parcel extends AggregateRoot {
  private constructor(
    private readonly _id: string,
    private readonly _locator: Locator,
    private readonly _manifest: Manifest,
    private readonly _tier: TraceabilityTier,
    private readonly _donorId: string | null,
    private _status: CustodyStatus,
    private _currentHolderId: string | null,
    private _currentLocationId: string | null,
    private _releasedAt: Date | null,
    private _hasUnverifiedCustody: boolean,
    private _contentChecks: ContentCheck[],
  ) {
    super();
  }

  static declare(
    manifest: Manifest,
    tier: TraceabilityTier,
    donorId: string | null,
  ): Parcel {
    // Item-tier means a single tracked item (one medicine, one valuable).
    if (tier === TraceabilityTier.Item) {
      const lines = manifest.lines;
      if (lines.length !== 1 || lines[0].quantity !== 1) {
        throw new InvalidItemTierException();
      }
    }

    const parcel = new Parcel(
      randomUUID(),
      Locator.generate(),
      manifest,
      tier,
      donorId,
      CustodyStatus.Declared,
      null,
      null,
      null,
      false,
      [],
    );
    parcel.apply(
      new ParcelDeclaredEvent(parcel._id, parcel._locator.value, tier, donorId),
    );
    return parcel;
  }

  static reconstruct(
    id: string,
    locator: Locator,
    manifest: Manifest,
    tier: TraceabilityTier,
    donorId: string | null,
    status: CustodyStatus,
    currentHolderId: string | null,
    currentLocationId: string | null,
    releasedAt: Date | null,
    hasUnverifiedCustody: boolean,
    contentChecks: ContentCheck[],
  ): Parcel {
    return new Parcel(
      id,
      locator,
      manifest,
      tier,
      donorId,
      status,
      currentHolderId,
      currentLocationId,
      releasedAt,
      hasUnverifiedCustody,
      contentChecks,
    );
  }

  // First custody event: a volunteer receives the parcel at a location.
  takeIntoCustody(holderId: string, locationId: string): void {
    if (this._status !== CustodyStatus.Declared) {
      throw new InvalidCustodyTransitionException(this._status, 'take into custody');
    }
    this._status = CustodyStatus.InCustody;
    this._currentHolderId = holderId;
    this._currentLocationId = locationId;
    this.apply(new ParcelTakenIntoCustodyEvent(this._id, holderId, locationId));
  }

  // Giver side of a dual-confirmation handoff. The releaser stays the holder of record
  // (accountable) until a receiver accepts.
  release(at: Date): void {
    if (this._status !== CustodyStatus.InCustody) {
      throw new InvalidCustodyTransitionException(this._status, 'release');
    }
    this._status = CustodyStatus.AwaitingAcceptance;
    this._releasedAt = at;
    this.apply(new ParcelReleasedEvent(this._id, this._currentHolderId!, at));
  }

  // Receiver side. Completes custody transfer to the new holder/location.
  acceptHandoff(newHolderId: string, newLocationId: string): void {
    if (this._status !== CustodyStatus.AwaitingAcceptance) {
      throw new InvalidCustodyTransitionException(this._status, 'accept handoff');
    }
    const fromHolderId = this._currentHolderId!;
    this._status = CustodyStatus.InCustody;
    this._currentHolderId = newHolderId;
    this._currentLocationId = newLocationId;
    this._releasedAt = null;
    this.apply(
      new ParcelHandoffAcceptedEvent(this._id, fromHolderId, newHolderId, newLocationId),
    );
  }

  // Terminal leg: the destination institution confirms it received the parcel. Closes the chain.
  confirmReceipt(receiverId: string, institutionLocationId: string): void {
    if (
      this._status !== CustodyStatus.InCustody &&
      this._status !== CustodyStatus.AwaitingAcceptance
    ) {
      throw new InvalidCustodyTransitionException(this._status, 'confirm receipt');
    }
    this._status = CustodyStatus.Received;
    this._currentHolderId = receiverId;
    this._currentLocationId = institutionLocationId;
    this._releasedAt = null;
    this.apply(
      new ParcelReceivedEvent(
        this._id,
        this._locator.value,
        this._donorId,
        institutionLocationId,
        receiverId,
      ),
    );
  }

  // Volunteer inspects the real contents at a center. Pure data capture (declared vs actual);
  // statistical misdeclaration scoring is computed later from these records.
  recordContentCheck(checkerId: string, actualLines: ManifestLine[], at: Date): void {
    if (this._status === CustodyStatus.Declared) {
      throw new InvalidCustodyTransitionException(this._status, 'content-check');
    }
    const matched = Parcel.linesMatch(this._manifest.lines, actualLines);
    this._contentChecks = [
      ...this._contentChecks,
      ContentCheck.record(checkerId, at, actualLines, matched),
    ];
    this.apply(new ParcelContentCheckedEvent(this._id, checkerId, matched));
  }

  // Quantities per category must match exactly; descriptions are ignored.
  private static linesMatch(declared: ManifestLine[], actual: ManifestLine[]): boolean {
    const totals = (lines: ManifestLine[]): Map<SupplyCategory, number> => {
      const m = new Map<SupplyCategory, number>();
      for (const l of lines) m.set(l.category, (m.get(l.category) ?? 0) + l.quantity);
      return m;
    };
    const a = totals(declared);
    const b = totals(actual);
    if (a.size !== b.size) return false;
    for (const [category, qty] of a) if (b.get(category) !== qty) return false;
    return true;
  }

  // Anomaly detector for a released-but-never-accepted parcel. Surfaced by monitoring/dashboard.
  isHandoffStale(now: Date, thresholdMs: number): boolean {
    if (this._status !== CustodyStatus.AwaitingAcceptance || !this._releasedAt) return false;
    return now.getTime() - this._releasedAt.getTime() > thresholdMs;
  }

  // Records (does not block) custody by a holder not verified as a volunteer.
  flagUnverifiedCustody(holderId: string): void {
    this._hasUnverifiedCustody = true;
    this.apply(new ParcelUnverifiedCustodyEvent(this._id, holderId));
  }

  get id(): string {
    return this._id;
  }
  get hasUnverifiedCustody(): boolean {
    return this._hasUnverifiedCustody;
  }
  get releasedAt(): Date | null {
    return this._releasedAt;
  }
  get contentChecks(): ContentCheck[] {
    return [...this._contentChecks];
  }
  get locator(): Locator {
    return this._locator;
  }
  get manifest(): Manifest {
    return this._manifest;
  }
  get tier(): TraceabilityTier {
    return this._tier;
  }
  get donorId(): string | null {
    return this._donorId;
  }
  get status(): CustodyStatus {
    return this._status;
  }
  get currentHolderId(): string | null {
    return this._currentHolderId;
  }
  get currentLocationId(): string | null {
    return this._currentLocationId;
  }
}
