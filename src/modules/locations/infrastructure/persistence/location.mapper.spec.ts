import { Location } from '../../domain/location.aggregate';
import { LocationType } from '../../domain/location-type';
import { GeoPoint } from '../../domain/value-objects/geo-point';
import { LocationMapper } from './location.mapper';

describe('LocationMapper', () => {
  it('round-trips a location through ORM and back', () => {
    const loc = Location.register(
      'Hospital Vargas',
      LocationType.DestinationInstitution,
      GeoPoint.create(10.5, -66.9),
    );

    const back = LocationMapper.toDomain(LocationMapper.toOrm(loc))!;

    expect(back.id).toBe(loc.id);
    expect(back.name).toBe('Hospital Vargas');
    expect(back.type).toBe(LocationType.DestinationInstitution);
    expect(back.geo.lat).toBe(10.5);
    expect(back.geo.lng).toBe(-66.9);
    expect(back.getUncommittedEvents()).toHaveLength(0);
  });
});
