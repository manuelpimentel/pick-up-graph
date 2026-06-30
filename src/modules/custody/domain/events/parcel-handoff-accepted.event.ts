export class ParcelHandoffAcceptedEvent {
  constructor(
    public readonly parcelId: string,
    public readonly fromHolderId: string,
    public readonly toHolderId: string,
    public readonly locationId: string,
  ) {}
}
