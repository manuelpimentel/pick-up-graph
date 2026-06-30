import { Location } from './location.aggregate';
import { LocationType } from './location-type';
import { GeoPoint } from './value-objects/geo-point';
import { LocationRegisteredEvent } from './events/location-registered.event';

describe('Location', () => {
  it('registers with a name, type and geo point', () => {
    const loc = Location.register(
      'Centro Chacao',
      LocationType.CollectionCenter,
      GeoPoint.create(10.5, -66.9),
    );

    expect(loc.id).toBeDefined();
    expect(loc.name).toBe('Centro Chacao');
    expect(loc.type).toBe(LocationType.CollectionCenter);
    expect(loc.geo.lat).toBe(10.5);
  });

  it('emits LocationRegisteredEvent on registration', () => {
    const loc = Location.register(
      'Hospital Vargas',
      LocationType.DestinationInstitution,
      GeoPoint.create(10.5, -66.9),
    );
    const events = loc.getUncommittedEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(LocationRegisteredEvent);
    expect(events[0]).toMatchObject({
      locationId: loc.id,
      type: LocationType.DestinationInstitution,
    });
  });
});
