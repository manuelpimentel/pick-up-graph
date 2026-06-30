import { SupplyCategory } from '../../../shared/supply-category';

export interface NodePoint {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
}
export interface SupplyPoint {
  locationId: string;
  category: SupplyCategory;
  units: number;
}
export interface DemandPoint {
  locationId: string;
  category: SupplyCategory;
  quantity: number;
  urgency: string;
}

export interface NodeDeficit {
  category: SupplyCategory;
  quantity: number;
  urgency: string;
}
export interface NodeOverview {
  locationId: string;
  name: string;
  type: string;
  supplyByCategory: Partial<Record<SupplyCategory, number>>;
  deficits: NodeDeficit[];
}
export interface MoveSuggestion {
  category: SupplyCategory;
  fromLocationId: string;
  toLocationId: string;
  units: number;
  distanceKm: number;
}
export interface DistributionOverview {
  nodes: NodeOverview[];
  suggestions: MoveSuggestion[];
}

function distanceKm(a: NodePoint, b: NodePoint): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const key = (locationId: string, category: SupplyCategory) => `${locationId}|${category}`;

// Overlay supply on hand against open demand per node, and propose nearest-match moves.
// ponytail: greedy per-deficit using a static surplus snapshot — no capacity tracking across
// multiple deficits, O(nodes²). Swap in a real assignment/VRP solver if it matters.
export function computeOverview(
  nodes: NodePoint[],
  supply: SupplyPoint[],
  demand: DemandPoint[],
): DistributionOverview {
  const supplyAt = new Map<string, number>();
  for (const s of supply) supplyAt.set(key(s.locationId, s.category), (supplyAt.get(key(s.locationId, s.category)) ?? 0) + s.units);

  // Aggregate demand per node+category (sum quantity, keep the strongest urgency seen).
  const demandAt = new Map<string, { quantity: number; urgency: string }>();
  for (const d of demand) {
    const k = key(d.locationId, d.category);
    const prev = demandAt.get(k);
    demandAt.set(k, {
      quantity: (prev?.quantity ?? 0) + d.quantity,
      urgency: strongerUrgency(prev?.urgency, d.urgency),
    });
  }

  const nodeOverviews: NodeOverview[] = nodes.map((n) => {
    const supplyByCategory: Partial<Record<SupplyCategory, number>> = {};
    for (const s of supply) {
      if (s.locationId === n.id) {
        supplyByCategory[s.category] = (supplyByCategory[s.category] ?? 0) + s.units;
      }
    }
    const deficits: NodeDeficit[] = [];
    for (const [k, d] of demandAt) {
      const [locationId, category] = k.split('|') as [string, SupplyCategory];
      if (locationId !== n.id) continue;
      const unmet = d.quantity - (supplyAt.get(k) ?? 0);
      if (unmet > 0) deficits.push({ category, quantity: unmet, urgency: d.urgency });
    }
    return { locationId: n.id, name: n.name, type: n.type, supplyByCategory, deficits };
  });

  // Surplus per node+category = supply minus that node's own demand.
  const surplusAt = new Map<string, number>();
  for (const [k, units] of supplyAt) {
    const localDemand = demandAt.get(k)?.quantity ?? 0;
    const surplus = units - localDemand;
    if (surplus > 0) surplusAt.set(k, surplus);
  }
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  const suggestions: MoveSuggestion[] = [];
  for (const node of nodeOverviews) {
    for (const deficit of node.deficits) {
      const to = nodeById.get(node.locationId)!;
      let best: { from: NodePoint; surplus: number; dist: number } | null = null;
      for (const [k, surplus] of surplusAt) {
        const [fromId, category] = k.split('|') as [string, SupplyCategory];
        if (category !== deficit.category || fromId === node.locationId) continue;
        const from = nodeById.get(fromId);
        if (!from) continue;
        const dist = distanceKm(from, to);
        if (!best || dist < best.dist) best = { from, surplus, dist };
      }
      if (best) {
        suggestions.push({
          category: deficit.category,
          fromLocationId: best.from.id,
          toLocationId: node.locationId,
          units: Math.min(deficit.quantity, best.surplus),
          distanceKm: best.dist,
        });
      }
    }
  }

  return { nodes: nodeOverviews, suggestions };
}

const URGENCY_RANK: Record<string, number> = { LOW: 1, NORMAL: 2, CRITICAL: 3 };
function strongerUrgency(a: string | undefined, b: string): string {
  if (!a) return b;
  return (URGENCY_RANK[b] ?? 0) > (URGENCY_RANK[a] ?? 0) ? b : a;
}
