import { Volunteer } from './volunteer.aggregate';
import { VerificationStatus } from './verification-status';
import { VolunteerRegisteredEvent } from './events/volunteer-registered.event';
import { VerificationLinkIssuedEvent } from './events/verification-link-issued.event';
import { VolunteerVerifiedEvent } from './events/volunteer-verified.event';
import { InvalidVerificationTransitionException } from './exceptions/invalid-verification-transition.exception';

const verifiedVolunteer = () => {
  const v = Volunteer.register('58412345678');
  v.startVerification('sess-1', 'https://verify.didit.me/sess-1');
  v.commit();
  return v;
};

describe('Volunteer', () => {
  it('registers in PENDING and cannot hold custody yet', () => {
    const v = Volunteer.register('58412345678');
    expect(v.phone).toBe('58412345678');
    expect(v.status).toBe(VerificationStatus.Pending);
    expect(v.canHoldCustody).toBe(false);
  });

  it('emits VolunteerRegisteredEvent on registration', () => {
    const v = Volunteer.register('58412345678');
    const events = v.getUncommittedEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(VolunteerRegisteredEvent);
    expect(events[0]).toMatchObject({ volunteerId: v.id, phone: '58412345678' });
  });

  it('moves to IN_PROGRESS and emits the verification link when verification starts', () => {
    const v = Volunteer.register('58412345678');
    v.commit(); // clear registration event
    v.startVerification('sess-1', 'https://verify.didit.me/sess-1');

    expect(v.status).toBe(VerificationStatus.InProgress);
    expect(v.sessionId).toBe('sess-1');
    const events = v.getUncommittedEvents();
    expect(events[0]).toBeInstanceOf(VerificationLinkIssuedEvent);
    expect(events[0]).toMatchObject({
      phone: '58412345678',
      verificationUrl: 'https://verify.didit.me/sess-1',
    });
  });

  it('becomes VERIFIED and can hold custody, emitting VolunteerVerifiedEvent', () => {
    const v = verifiedVolunteer();
    v.markVerified();

    expect(v.status).toBe(VerificationStatus.Verified);
    expect(v.canHoldCustody).toBe(true);
    expect(v.getUncommittedEvents()[0]).toBeInstanceOf(VolunteerVerifiedEvent);
  });

  it('rejects verification approval unless verification is in progress', () => {
    const v = Volunteer.register('58412345678'); // still PENDING
    expect(() => v.markVerified()).toThrow(InvalidVerificationTransitionException);
  });

  it('becomes DECLINED and cannot hold custody', () => {
    const v = verifiedVolunteer();
    v.markDeclined();
    expect(v.status).toBe(VerificationStatus.Declined);
    expect(v.canHoldCustody).toBe(false);
  });

  it('refuses to decline an already-verified volunteer', () => {
    const v = verifiedVolunteer();
    v.markVerified();
    expect(() => v.markDeclined()).toThrow(InvalidVerificationTransitionException);
  });
});
