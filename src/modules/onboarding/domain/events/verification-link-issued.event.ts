// Carries the didit verification URL out to the WhatsApp listener. URL is transient (not persisted).
export class VerificationLinkIssuedEvent {
  constructor(
    public readonly volunteerId: string,
    public readonly phone: string,
    public readonly verificationUrl: string,
  ) {}
}
