import { SupplyCategory } from './supply-category';

export class ManifestLine {
  private constructor(
    private readonly _category: SupplyCategory,
    private readonly _quantity: number,
    private readonly _description: string | null,
  ) {}

  static create(
    category: SupplyCategory,
    quantity: number,
    description?: string,
  ): ManifestLine {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Manifest line quantity must be a positive integer, got ${quantity}`);
    }
    return new ManifestLine(category, quantity, description ?? null);
  }

  static reconstruct(
    category: SupplyCategory,
    quantity: number,
    description: string | null,
  ): ManifestLine {
    return new ManifestLine(category, quantity, description);
  }

  get category(): SupplyCategory {
    return this._category;
  }
  get quantity(): number {
    return this._quantity;
  }
  get description(): string | null {
    return this._description;
  }
}
