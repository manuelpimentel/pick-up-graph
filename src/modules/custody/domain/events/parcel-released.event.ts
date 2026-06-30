export class ParcelReleasedEvent {
  constructor(
    public readonly parcelId: string,
    public readonly releasedBy: string,
    public readonly at: Date,
  ) {}
}
