export class InvalidNeedTransitionException extends Error {
  constructor(from: string, action: string) {
    super(`Cannot ${action} a need in status ${from}`);
    this.name = 'InvalidNeedTransitionException';
  }
}
