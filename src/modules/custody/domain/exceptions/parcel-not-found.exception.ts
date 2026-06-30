export class ParcelNotFoundException extends Error {
  constructor(locator: string) {
    super(`No parcel found for locator ${locator}`);
    this.name = 'ParcelNotFoundException';
  }
}
