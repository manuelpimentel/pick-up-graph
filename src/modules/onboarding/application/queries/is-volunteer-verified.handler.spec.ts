import { IsVolunteerVerifiedHandler } from './is-volunteer-verified.handler';
import { IsVolunteerVerifiedQuery } from './is-volunteer-verified.query';
import { Volunteer } from '../../domain/volunteer.aggregate';
import { InMemoryVolunteers } from '../../test-support/in-memory-volunteers';

const verified = (phone: string) => {
  const v = Volunteer.register(phone);
  v.startVerification('s', 'u');
  v.markVerified();
  return v;
};

describe('IsVolunteerVerifiedHandler', () => {
  it('is true for a verified volunteer', async () => {
    const repo = new InMemoryVolunteers();
    await repo.save(verified('58412'));
    const handler = new IsVolunteerVerifiedHandler(repo);
    expect(await handler.execute(new IsVolunteerVerifiedQuery('58412'))).toBe(true);
  });

  it('is false for unknown or not-yet-verified volunteers', async () => {
    const repo = new InMemoryVolunteers();
    await repo.save(Volunteer.register('58499')); // still PENDING
    const handler = new IsVolunteerVerifiedHandler(repo);

    expect(await handler.execute(new IsVolunteerVerifiedQuery('nope'))).toBe(false);
    expect(await handler.execute(new IsVolunteerVerifiedQuery('58499'))).toBe(false);
  });
});
