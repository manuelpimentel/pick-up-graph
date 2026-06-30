import { Location } from '../domain/location.aggregate';
import { LocationRepository } from '../domain/ports/location.repository';

// Test double for LocationRepository. Excluded from the production build (tsconfig.build.json).
export class InMemoryLocations implements LocationRepository {
  readonly store = new Map<string, Location>();

  async findById(id: string) {
    return this.store.get(id) ?? null;
  }
  async findAll() {
    return [...this.store.values()];
  }
  async save(location: Location) {
    this.store.set(location.id, location);
  }
}

export const fakePublisher = { mergeObjectContext: (a: any) => a } as any;
