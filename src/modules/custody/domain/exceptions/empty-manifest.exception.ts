export class EmptyManifestException extends Error {
  constructor() {
    super('A parcel manifest must declare at least one line');
    this.name = 'EmptyManifestException';
  }
}
