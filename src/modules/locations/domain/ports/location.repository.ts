import { Location } from '../location.aggregate';

export const LOCATION_REPOSITORY = Symbol('LocationRepository');

export interface LocationRepository {
  findById(id: string): Promise<Location | null>;
  findAll(): Promise<Location[]>;
  save(location: Location): Promise<void>;
}
