export class InvalidVerificationTransitionException extends Error {
  constructor(from: string, action: string) {
    super(`Cannot ${action} a volunteer in status ${from}`);
    this.name = 'InvalidVerificationTransitionException';
  }
}
