import { DeclareParcelHandler } from './declare-parcel.handler';
import { DeclareParcelCommand } from './declare-parcel.command';
import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';
import { CustodyStatus } from '../../domain/custody-status';
import { InvalidItemTierException } from '../../domain/exceptions/invalid-item-tier.exception';
import { InMemoryParcels, fakePublisher } from '../../test-support/in-memory-parcels';

describe('DeclareParcelHandler', () => {
  it('declares a parcel and returns its id and locator', async () => {
    const repo = new InMemoryParcels();
    const handler = new DeclareParcelHandler(repo, fakePublisher);

    const { id, locator } = await handler.execute(
      new DeclareParcelCommand(
        [{ category: SupplyCategory.Water, quantity: 20, description: '500ml' }],
        TraceabilityTier.Lot,
        'donor-1',
      ),
    );

    expect(locator).toMatch(/^PCL-/);
    const saved = await repo.findById(id);
    expect(saved!.status).toBe(CustodyStatus.Declared);
    expect(saved!.manifest.lines[0].category).toBe(SupplyCategory.Water);
    expect(saved!.donorId).toBe('donor-1');
  });

  it('rejects an item-tier parcel with more than one unit', async () => {
    const repo = new InMemoryParcels();
    const handler = new DeclareParcelHandler(repo, fakePublisher);

    await expect(
      handler.execute(
        new DeclareParcelCommand(
          [{ category: SupplyCategory.Medicine, quantity: 5 }],
          TraceabilityTier.Item,
          null,
        ),
      ),
    ).rejects.toThrow(InvalidItemTierException);
  });
});
