import { RegisterVolunteerHandler } from './register-volunteer.handler';
import { RegisterVolunteerCommand } from './register-volunteer.command';
import { Volunteer } from '../../domain/volunteer.aggregate';
import { VerificationStatus } from '../../domain/verification-status';
import { IdentityVerificationPort } from '../ports/identity-verification.port';
import { InMemoryVolunteers, fakePublisher } from '../../test-support/in-memory-volunteers';

describe('RegisterVolunteerHandler', () => {
  it('registers a new volunteer and opens a didit verification session tied to its id', async () => {
    const repo = new InMemoryVolunteers();
    const vendorData: string[] = [];
    const idv: IdentityVerificationPort = {
      createSession: async (vd) => {
        vendorData.push(vd);
        return { sessionId: 'sess-1', verificationUrl: 'https://verify/sess-1' };
      },
    };
    const handler = new RegisterVolunteerHandler(repo, idv, fakePublisher);

    await handler.execute(new RegisterVolunteerCommand('58412345678'));

    const saved = await repo.findByPhone('58412345678');
    expect(saved).not.toBeNull();
    expect(saved!.status).toBe(VerificationStatus.InProgress);
    expect(saved!.sessionId).toBe('sess-1');
    expect(vendorData).toEqual([saved!.id]);
  });

  it('does not open a new session for an already-verified volunteer', async () => {
    const repo = new InMemoryVolunteers();
    const existing = Volunteer.register('58412345678');
    existing.startVerification('old', 'https://old');
    existing.markVerified();
    await repo.save(existing);

    let called = false;
    const idv: IdentityVerificationPort = {
      createSession: async (vd) => {
        called = true;
        return { sessionId: 'x', verificationUrl: 'y' };
      },
    };
    const handler = new RegisterVolunteerHandler(repo, idv, fakePublisher);

    await handler.execute(new RegisterVolunteerCommand('58412345678'));

    expect(called).toBe(false);
  });
});
