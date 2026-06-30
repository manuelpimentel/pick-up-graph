export class InvalidCustodyTransitionException extends Error {
  constructor(from: string, action: string) {
    super(`Cannot ${action} a parcel in status ${from}`);
    this.name = 'InvalidCustodyTransitionException';
  }
}
