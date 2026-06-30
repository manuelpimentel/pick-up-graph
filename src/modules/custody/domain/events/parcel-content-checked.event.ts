// Records that a parcel's real contents were inspected. matched=false is the misdeclaration signal.
export class ParcelContentCheckedEvent {
  constructor(
    public readonly parcelId: string,
    public readonly checkerId: string,
    public readonly matched: boolean,
  ) {}
}
