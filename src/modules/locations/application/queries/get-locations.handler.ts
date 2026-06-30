import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  LOCATION_REPOSITORY,
  LocationRepository,
} from '../../domain/ports/location.repository';
import { GetLocationsQuery, LocationView } from './get-locations.query';

@QueryHandler(GetLocationsQuery)
export class GetLocationsHandler implements IQueryHandler<GetLocationsQuery, LocationView[]> {
  constructor(@Inject(LOCATION_REPOSITORY) private readonly repo: LocationRepository) {}

  async execute(_query: GetLocationsQuery): Promise<LocationView[]> {
    const locations = await this.repo.findAll();
    return locations.map((l) => ({
      id: l.id,
      name: l.name,
      type: l.type,
      lat: l.geo.lat,
      lng: l.geo.lng,
    }));
  }
}
