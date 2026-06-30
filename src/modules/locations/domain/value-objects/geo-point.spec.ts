import { GeoPoint } from './geo-point';
import { InvalidGeoPointException } from '../exceptions/invalid-geo-point.exception';

describe('GeoPoint', () => {
  it('holds a valid latitude/longitude', () => {
    const p = GeoPoint.create(10.5, -66.9); // Caracas-ish
    expect(p.lat).toBe(10.5);
    expect(p.lng).toBe(-66.9);
  });

  it('rejects out-of-range coordinates', () => {
    expect(() => GeoPoint.create(91, 0)).toThrow(InvalidGeoPointException);
    expect(() => GeoPoint.create(0, 181)).toThrow(InvalidGeoPointException);
  });
});
