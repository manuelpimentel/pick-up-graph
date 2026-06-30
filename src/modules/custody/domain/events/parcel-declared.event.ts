import { TraceabilityTier } from '../value-objects/traceability-tier';

export class ParcelDeclaredEvent {
  constructor(
    public readonly parcelId: string,
    public readonly locator: string,
    public readonly tier: TraceabilityTier,
    public readonly donorId: string | null,
  ) {}
}
