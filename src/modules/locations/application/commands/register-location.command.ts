import { LocationType } from '../../domain/location-type';

export class RegisterLocationCommand {
  constructor(
    public readonly name: string,
    public readonly type: LocationType,
    public readonly lat: number,
    public readonly lng: number,
  ) {}
}
