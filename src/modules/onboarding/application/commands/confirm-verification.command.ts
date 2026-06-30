// status is the raw didit verification status string (e.g. 'Approved', 'Declined', 'In Review').
export class ConfirmVerificationCommand {
  constructor(
    public readonly sessionId: string,
    public readonly status: string,
  ) {}
}
