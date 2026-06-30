import { Volunteer } from '../domain/volunteer.aggregate';
import { VolunteerRepository } from '../domain/ports/volunteer.repository';

// Test double for VolunteerRepository. Excluded from the production build (see tsconfig.build.json).
export class InMemoryVolunteers implements VolunteerRepository {
  readonly store = new Map<string, Volunteer>();

  async findById(id: string) {
    return this.store.get(id) ?? null;
  }
  async findByPhone(phone: string) {
    return [...this.store.values()].find((v) => v.phone === phone) ?? null;
  }
  async findBySessionId(sessionId: string) {
    return [...this.store.values()].find((v) => v.sessionId === sessionId) ?? null;
  }
  async save(v: Volunteer) {
    this.store.set(v.id, v);
  }
}

// EventPublisher.mergeObjectContext only wires event dispatch; identity suffices for unit tests.
export const fakePublisher = { mergeObjectContext: (a: any) => a } as any;
