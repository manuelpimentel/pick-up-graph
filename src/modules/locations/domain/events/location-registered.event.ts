import { LocationType } from '../location-type';

export class LocationRegisteredEvent {
  constructor(
    public readonly locationId: string,
    public readonly name: string,
    public readonly type: LocationType,
  ) {}
}
