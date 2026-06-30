import { Need } from '../domain/need.aggregate';
import { NeedStatus } from '../domain/need-status';
import { NeedRepository } from '../domain/ports/need.repository';

// Test double for NeedRepository. Excluded from the production build (tsconfig.build.json).
export class InMemoryNeeds implements NeedRepository {
  readonly store = new Map<string, Need>();

  async findById(id: string) {
    return this.store.get(id) ?? null;
  }
  async findOpen() {
    return [...this.store.values()].filter((n) => n.status === NeedStatus.Open);
  }
  async save(need: Need) {
    this.store.set(need.id, need);
  }
}

export const fakePublisher = { mergeObjectContext: (a: any) => a } as any;
