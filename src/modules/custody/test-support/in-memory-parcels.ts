import { Parcel } from '../domain/parcel.aggregate';
import { CustodyStatus } from '../domain/custody-status';
import { ParcelRepository } from '../domain/ports/parcel.repository';

// Test double for ParcelRepository. Excluded from the production build (tsconfig.build.json).
export class InMemoryParcels implements ParcelRepository {
  readonly store = new Map<string, Parcel>();

  async findById(id: string) {
    return this.store.get(id) ?? null;
  }
  async findByLocator(locator: string) {
    return [...this.store.values()].find((p) => p.locator.value === locator) ?? null;
  }
  async findInCustody() {
    return [...this.store.values()].filter(
      (p) =>
        p.status === CustodyStatus.InCustody ||
        p.status === CustodyStatus.AwaitingAcceptance,
    );
  }
  async save(parcel: Parcel) {
    this.store.set(parcel.id, parcel);
  }
}

export const fakePublisher = { mergeObjectContext: (a: any) => a } as any;
