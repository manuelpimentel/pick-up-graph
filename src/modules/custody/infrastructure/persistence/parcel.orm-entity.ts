import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { SupplyCategory } from '../../domain/value-objects/supply-category';

export interface ManifestLineRow {
  category: SupplyCategory;
  quantity: number;
  description: string | null;
}

export interface ContentCheckRow {
  checkerId: string;
  at: string; // ISO timestamp
  actualLines: ManifestLineRow[];
  matched: boolean;
}

@Entity('parcels')
export class ParcelOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column()
  locator!: string;

  // ponytail: manifest lines stored as JSON; normalise to a table only if we need to query by line.
  @Column('jsonb')
  manifest!: ManifestLineRow[];

  @Column()
  tier!: string;

  @Column({ type: 'varchar', nullable: true })
  donorId!: string | null;

  @Column()
  status!: string;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  currentHolderId!: string | null;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  currentLocationId!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  releasedAt!: Date | null;

  @Column({ default: false })
  hasUnverifiedCustody!: boolean;

  @Column('jsonb', { default: () => "'[]'" })
  contentChecks!: ContentCheckRow[];
}
