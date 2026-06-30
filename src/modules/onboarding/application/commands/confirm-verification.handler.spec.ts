import { ConfirmVerificationHandler } from './confirm-verification.handler';
import { ConfirmVerificationCommand } from './confirm-verification.command';
import { Volunteer } from '../../domain/volunteer.aggregate';
import { VerificationStatus } from '../../domain/verification-status';
import { InMemoryVolunteers, fakePublisher } from '../../test-support/in-memory-volunteers';

const inProgressVolunteer = async (repo: InMemoryVolunteers) => {
  const v = Volunteer.register('58412345678');
  v.startVerification('sess-1', 'https://verify/sess-1');
  await repo.save(v);
  return v;
};

describe('ConfirmVerificationHandler', () => {
  it('verifies the volunteer when didit reports Approved', async () => {
    const repo = new InMemoryVolunteers();
    const v = await inProgressVolunteer(repo);
    const handler = new ConfirmVerificationHandler(repo, fakePublisher);

    await handler.execute(new ConfirmVerificationCommand('sess-1', 'Approved'));

    expect((await repo.findById(v.id))!.status).toBe(VerificationStatus.Verified);
  });

  it('declines the volunteer when didit reports Declined', async () => {
    const repo = new InMemoryVolunteers();
    const v = await inProgressVolunteer(repo);
    const handler = new ConfirmVerificationHandler(repo, fakePublisher);

    await handler.execute(new ConfirmVerificationCommand('sess-1', 'Declined'));

    expect((await repo.findById(v.id))!.status).toBe(VerificationStatus.Declined);
  });

  it('leaves the volunteer untouched on a non-terminal status like In Review', async () => {
    const repo = new InMemoryVolunteers();
    const v = await inProgressVolunteer(repo);
    const handler = new ConfirmVerificationHandler(repo, fakePublisher);

    await handler.execute(new ConfirmVerificationCommand('sess-1', 'In Review'));

    expect((await repo.findById(v.id))!.status).toBe(VerificationStatus.InProgress);
  });

  it('is idempotent when didit retries an Approved webhook', async () => {
    const repo = new InMemoryVolunteers();
    const v = await inProgressVolunteer(repo);
    const handler = new ConfirmVerificationHandler(repo, fakePublisher);

    await handler.execute(new ConfirmVerificationCommand('sess-1', 'Approved'));
    await expect(
      handler.execute(new ConfirmVerificationCommand('sess-1', 'Approved')),
    ).resolves.toBeUndefined();

    expect((await repo.findById(v.id))!.status).toBe(VerificationStatus.Verified);
  });

  it('ignores webhooks for an unknown session', async () => {
    const repo = new InMemoryVolunteers();
    const handler = new ConfirmVerificationHandler(repo, fakePublisher);

    await expect(
      handler.execute(new ConfirmVerificationCommand('nope', 'Approved')),
    ).resolves.toBeUndefined();
  });
});
