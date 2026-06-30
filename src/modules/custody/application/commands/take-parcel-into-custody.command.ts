export class TakeParcelIntoCustodyCommand {
  constructor(
    public readonly locator: string,
    public readonly holderId: string,
    public readonly locationId: string,
  ) {}
}
