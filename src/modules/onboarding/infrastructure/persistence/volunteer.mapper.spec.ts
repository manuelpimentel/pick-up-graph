import { Volunteer } from '../../domain/volunteer.aggregate';
import { VerificationStatus } from '../../domain/verification-status';
import { VolunteerMapper } from './volunteer.mapper';

describe('VolunteerMapper', () => {
  it('round-trips a volunteer through ORM and back without firing events', () => {
    const v = Volunteer.register('58412345678');
    v.startVerification('sess-1', 'https://verify/sess-1');

    const back = VolunteerMapper.toDomain(VolunteerMapper.toOrm(v))!;

    expect(back.id).toBe(v.id);
    expect(back.phone).toBe('58412345678');
    expect(back.status).toBe(VerificationStatus.InProgress);
    expect(back.sessionId).toBe('sess-1');
    expect(back.getUncommittedEvents()).toHaveLength(0);
  });

  it('maps null ORM to null', () => {
    expect(VolunteerMapper.toDomain(null)).toBeNull();
  });
});
