import { computeOverview } from './overview';
import { SupplyCategory } from '../../../shared/supply-category';

const A = { id: 'A', name: 'Centro A', type: 'COLLECTION_CENTER', lat: 10.0, lng: -66.9 };
const B = { id: 'B', name: 'Hospital B', type: 'DESTINATION_INSTITUTION', lat: 10.1, lng: -66.9 };
const C = { id: 'C', name: 'Centro C', type: 'COLLECTION_CENTER', lat: 10.09, lng: -66.9 };

describe('computeOverview', () => {
  it('reports a deficit and suggests a move from the nearest surplus node', () => {
    const overview = computeOverview(
      [A, B],
      [{ locationId: 'A', category: SupplyCategory.Water, units: 50 }],
      [{ locationId: 'B', category: SupplyCategory.Water, quantity: 30, urgency: 'CRITICAL' }],
    );

    const b = overview.nodes.find((n) => n.locationId === 'B')!;
    expect(b.deficits).toEqual([
      { category: SupplyCategory.Water, quantity: 30, urgency: 'CRITICAL' },
    ]);

    expect(overview.suggestions).toHaveLength(1);
    const s = overview.suggestions[0];
    expect(s).toMatchObject({
      category: SupplyCategory.Water,
      fromLocationId: 'A',
      toLocationId: 'B',
      units: 30,
    });
    expect(s.distanceKm).toBeGreaterThan(0);
  });

  it('reports no deficit or suggestion when local supply covers demand', () => {
    const overview = computeOverview(
      [B],
      [{ locationId: 'B', category: SupplyCategory.Water, units: 40 }],
      [{ locationId: 'B', category: SupplyCategory.Water, quantity: 30, urgency: 'NORMAL' }],
    );

    expect(overview.nodes[0].deficits).toEqual([]);
    expect(overview.suggestions).toEqual([]);
  });

  it('picks the nearest of several surplus nodes', () => {
    const overview = computeOverview(
      [A, B, C], // C is much closer to B than A
      [
        { locationId: 'A', category: SupplyCategory.Water, units: 100 },
        { locationId: 'C', category: SupplyCategory.Water, units: 100 },
      ],
      [{ locationId: 'B', category: SupplyCategory.Water, quantity: 20, urgency: 'LOW' }],
    );

    expect(overview.suggestions[0].fromLocationId).toBe('C');
    expect(overview.suggestions[0].units).toBe(20);
  });
});
