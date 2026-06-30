import { Parcel } from '../parcel.aggregate';

export const PARCEL_REPOSITORY = Symbol('ParcelRepository');

export interface ParcelRepository {
  findById(id: string): Promise<Parcel | null>;
  findByLocator(locator: string): Promise<Parcel | null>;
  // Parcels physically in the chain right now (held or awaiting handoff) — i.e. supply on hand.
  findInCustody(): Promise<Parcel[]>;
  save(parcel: Parcel): Promise<void>;
}
