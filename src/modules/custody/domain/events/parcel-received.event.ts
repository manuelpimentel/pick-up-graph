// Terminal event: the parcel reached its destination institution and was received. Closes the chain.
export class ParcelReceivedEvent {
  constructor(
    public readonly parcelId: string,
    public readonly locator: string,
    public readonly donorId: string | null,
    public readonly institutionLocationId: string,
    public readonly receiverId: string,
  ) {}
}
