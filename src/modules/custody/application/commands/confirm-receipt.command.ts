export class ConfirmReceiptCommand {
  constructor(
    public readonly locator: string,
    public readonly receiverId: string,
    public readonly institutionLocationId: string,
  ) {}
}
