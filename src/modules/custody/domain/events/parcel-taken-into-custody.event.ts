export class ParcelTakenIntoCustodyEvent {
  constructor(
    public readonly parcelId: string,
    public readonly holderId: string,
    public readonly locationId: string,
  ) {}
}
