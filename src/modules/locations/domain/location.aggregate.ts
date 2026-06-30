import { AggregateRoot } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { LocationType } from './location-type';
import { GeoPoint } from './value-objects/geo-point';
import { LocationRegisteredEvent } from './events/location-registered.event';

export class Location extends AggregateRoot {
  private constructor(
    private readonly _id: string,
    private readonly _name: string,
    private readonly _type: LocationType,
    private readonly _geo: GeoPoint,
  ) {
    super();
  }

  static register(name: string, type: LocationType, geo: GeoPoint): Location {
    const location = new Location(randomUUID(), name, type, geo);
    location.apply(new LocationRegisteredEvent(location._id, name, type));
    return location;
  }

  static reconstruct(id: string, name: string, type: LocationType, geo: GeoPoint): Location {
    return new Location(id, name, type, geo);
  }

  get id(): string {
    return this._id;
  }
  get name(): string {
    return this._name;
  }
  get type(): LocationType {
    return this._type;
  }
  get geo(): GeoPoint {
    return this._geo;
  }
}
