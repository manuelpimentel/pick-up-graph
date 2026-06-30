export class InvalidGeoPointException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidGeoPointException';
  }
}
