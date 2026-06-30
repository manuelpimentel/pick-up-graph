import { RegisterLocationHandler } from './register-location.handler';
import { RegisterLocationCommand } from './register-location.command';
import { LocationType } from '../../domain/location-type';
import { InvalidGeoPointException } from '../../domain/exceptions/invalid-geo-point.exception';
import { InMemoryLocations, fakePublisher } from '../../test-support/in-memory-locations';

describe('RegisterLocationHandler', () => {
  it('persists a location and returns its id', async () => {
    const repo = new InMemoryLocations();
    const handler = new RegisterLocationHandler(repo, fakePublisher);

    const id = await handler.execute(
      new RegisterLocationCommand('Centro Chacao', LocationType.CollectionCenter, 10.5, -66.9),
    );

    const saved = await repo.findById(id);
    expect(saved!.name).toBe('Centro Chacao');
    expect(saved!.type).toBe(LocationType.CollectionCenter);
    expect(saved!.geo.lng).toBe(-66.9);
  });

  it('rejects invalid coordinates before persisting', async () => {
    const repo = new InMemoryLocations();
    const handler = new RegisterLocationHandler(repo, fakePublisher);

    await expect(
      handler.execute(new RegisterLocationCommand('Bad', LocationType.TransitPoint, 999, 0)),
    ).rejects.toThrow(InvalidGeoPointException);
    expect(await repo.findAll()).toHaveLength(0);
  });
});
