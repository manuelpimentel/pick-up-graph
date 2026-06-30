import { InvalidGeoPointException } from '../exceptions/invalid-geo-point.exception';

export class GeoPoint {
  private constructor(
    private readonly _lat: number,
    private readonly _lng: number,
  ) {}

  static create(lat: number, lng: number): GeoPoint {
    if (lat < -90 || lat > 90) {
      throw new InvalidGeoPointException(`Latitude out of range: ${lat}`);
    }
    if (lng < -180 || lng > 180) {
      throw new InvalidGeoPointException(`Longitude out of range: ${lng}`);
    }
    return new GeoPoint(lat, lng);
  }

  static reconstruct(lat: number, lng: number): GeoPoint {
    return new GeoPoint(lat, lng);
  }

  get lat(): number {
    return this._lat;
  }
  get lng(): number {
    return this._lng;
  }
}
