export class NeedNotFoundException extends Error {
  constructor(id: string) {
    super(`No need found with id ${id}`);
    this.name = 'NeedNotFoundException';
  }
}
