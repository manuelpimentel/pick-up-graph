import { Need } from '../../domain/need.aggregate';
import { NeedStatus } from '../../domain/need-status';
import { Urgency } from '../../domain/urgency';
import { SupplyCategory } from '../../../../shared/supply-category';
import { NeedOrmEntity } from './need.orm-entity';

export class NeedMapper {
  static toDomain(orm: NeedOrmEntity | null): Need | null {
    if (!orm) return null;
    return Need.reconstruct(
      orm.id,
      orm.institutionLocationId,
      orm.category as SupplyCategory,
      orm.quantity,
      orm.urgency as Urgency,
      orm.status as NeedStatus,
    );
  }

  static toOrm(need: Need): NeedOrmEntity {
    const orm = new NeedOrmEntity();
    orm.id = need.id;
    orm.institutionLocationId = need.institutionLocationId;
    orm.category = need.category;
    orm.quantity = need.quantity;
    orm.urgency = need.urgency;
    orm.status = need.status;
    return orm;
  }
}
