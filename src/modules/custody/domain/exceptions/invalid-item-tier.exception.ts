export class InvalidItemTierException extends Error {
  constructor() {
    super('An item-tier parcel must declare exactly one unit');
    this.name = 'InvalidItemTierException';
  }
}
