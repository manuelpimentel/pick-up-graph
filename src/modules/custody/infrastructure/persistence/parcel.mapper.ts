import { Parcel } from '../../domain/parcel.aggregate';
import { CustodyStatus } from '../../domain/custody-status';
import { Locator } from '../../domain/value-objects/locator';
import { Manifest } from '../../domain/value-objects/manifest';
import { ManifestLine } from '../../domain/value-objects/manifest-line';
import { ContentCheck } from '../../domain/value-objects/content-check';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { ParcelOrmEntity } from './parcel.orm-entity';

export class ParcelMapper {
  static toDomain(orm: ParcelOrmEntity | null): Parcel | null {
    if (!orm) return null;
    const lines = orm.manifest.map((r) =>
      ManifestLine.reconstruct(r.category, r.quantity, r.description),
    );
    return Parcel.reconstruct(
      orm.id,
      Locator.reconstruct(orm.locator),
      Manifest.reconstruct(lines),
      orm.tier as TraceabilityTier,
      orm.donorId,
      orm.status as CustodyStatus,
      orm.currentHolderId,
      orm.currentLocationId,
      orm.releasedAt,
      orm.hasUnverifiedCustody,
      (orm.contentChecks ?? []).map((c) =>
        ContentCheck.reconstruct(
          c.checkerId,
          new Date(c.at),
          c.actualLines.map((l) =>
            ManifestLine.reconstruct(l.category, l.quantity, l.description),
          ),
          c.matched,
        ),
      ),
    );
  }

  static toOrm(parcel: Parcel): ParcelOrmEntity {
    const orm = new ParcelOrmEntity();
    orm.id = parcel.id;
    orm.locator = parcel.locator.value;
    orm.manifest = parcel.manifest.lines.map((l) => ({
      category: l.category,
      quantity: l.quantity,
      description: l.description,
    }));
    orm.tier = parcel.tier;
    orm.donorId = parcel.donorId;
    orm.status = parcel.status;
    orm.currentHolderId = parcel.currentHolderId;
    orm.currentLocationId = parcel.currentLocationId;
    orm.releasedAt = parcel.releasedAt;
    orm.hasUnverifiedCustody = parcel.hasUnverifiedCustody;
    orm.contentChecks = parcel.contentChecks.map((c) => ({
      checkerId: c.checkerId,
      at: c.at.toISOString(),
      actualLines: c.actualLines.map((l) => ({
        category: l.category,
        quantity: l.quantity,
        description: l.description,
      })),
      matched: c.matched,
    }));
    return orm;
  }
}
