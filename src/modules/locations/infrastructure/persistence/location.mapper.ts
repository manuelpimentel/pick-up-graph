import { Location } from '../../domain/location.aggregate';
import { LocationType } from '../../domain/location-type';
import { GeoPoint } from '../../domain/value-objects/geo-point';
import { LocationOrmEntity } from './location.orm-entity';

export class LocationMapper {
  static toDomain(orm: LocationOrmEntity | null): Location | null {
    if (!orm) return null;
    return Location.reconstruct(
      orm.id,
      orm.name,
      orm.type as LocationType,
      GeoPoint.reconstruct(orm.lat, orm.lng),
    );
  }

  static toOrm(location: Location): LocationOrmEntity {
    const orm = new LocationOrmEntity();
    orm.id = location.id;
    orm.name = location.name;
    orm.type = location.type;
    orm.lat = location.geo.lat;
    orm.lng = location.geo.lng;
    return orm;
  }
}
