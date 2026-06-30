import { AggregateRoot } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { VerificationStatus } from './verification-status';
import { VolunteerRegisteredEvent } from './events/volunteer-registered.event';
import { VerificationLinkIssuedEvent } from './events/verification-link-issued.event';
import { VolunteerVerifiedEvent } from './events/volunteer-verified.event';
import { InvalidVerificationTransitionException } from './exceptions/invalid-verification-transition.exception';

export class Volunteer extends AggregateRoot {
  private constructor(
    private readonly _id: string,
    private readonly _phone: string,
    private _status: VerificationStatus,
    private _sessionId: string | null,
  ) {
    super();
  }

  static register(phone: string): Volunteer {
    const volunteer = new Volunteer(randomUUID(), phone, VerificationStatus.Pending, null);
    volunteer.apply(new VolunteerRegisteredEvent(volunteer._id, phone));
    return volunteer;
  }

  // Rebuild from persistence — no events, no validation.
  static reconstruct(
    id: string,
    phone: string,
    status: VerificationStatus,
    sessionId: string | null,
  ): Volunteer {
    return new Volunteer(id, phone, status, sessionId);
  }

  startVerification(sessionId: string, verificationUrl: string): void {
    this._sessionId = sessionId;
    this._status = VerificationStatus.InProgress;
    this.apply(new VerificationLinkIssuedEvent(this._id, this._phone, verificationUrl));
  }

  markVerified(): void {
    if (this._status !== VerificationStatus.InProgress) {
      throw new InvalidVerificationTransitionException(this._status, 'verify');
    }
    this._status = VerificationStatus.Verified;
    this.apply(new VolunteerVerifiedEvent(this._id, this._phone));
  }

  markDeclined(): void {
    if (this._status === VerificationStatus.Verified) {
      throw new InvalidVerificationTransitionException(this._status, 'decline');
    }
    this._status = VerificationStatus.Declined;
  }

  get id(): string {
    return this._id;
  }
  get sessionId(): string | null {
    return this._sessionId;
  }
  get phone(): string {
    return this._phone;
  }
  get status(): VerificationStatus {
    return this._status;
  }
  get canHoldCustody(): boolean {
    return this._status === VerificationStatus.Verified;
  }
}
