import { SupplyCategory } from '../../domain/value-objects/supply-category';
import { TraceabilityTier } from '../../domain/value-objects/traceability-tier';

export interface ManifestLineInput {
  category: SupplyCategory;
  quantity: number;
  description?: string;
}

export class DeclareParcelCommand {
  constructor(
    public readonly lines: ManifestLineInput[],
    public readonly tier: TraceabilityTier,
    public readonly donorId: string | null,
  ) {}
}
