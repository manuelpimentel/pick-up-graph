// Anomaly: a parcel was held by someone not verified as a volunteer. Recorded, never blocked.
export class ParcelUnverifiedCustodyEvent {
  constructor(
    public readonly parcelId: string,
    public readonly holderId: string,
  ) {}
}
