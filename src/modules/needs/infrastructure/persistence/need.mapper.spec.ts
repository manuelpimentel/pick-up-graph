import { Need } from '../../domain/need.aggregate';
import { NeedStatus } from '../../domain/need-status';
import { Urgency } from '../../domain/urgency';
import { SupplyCategory } from '../../../../shared/supply-category';
import { NeedMapper } from './need.mapper';

describe('NeedMapper', () => {
  it('round-trips a need through ORM and back', () => {
    const need = Need.post('hospital-1', SupplyCategory.Medicine, 50, Urgency.Critical);

    const back = NeedMapper.toDomain(NeedMapper.toOrm(need))!;

    expect(back.id).toBe(need.id);
    expect(back.institutionLocationId).toBe('hospital-1');
    expect(back.category).toBe(SupplyCategory.Medicine);
    expect(back.quantity).toBe(50);
    expect(back.urgency).toBe(Urgency.Critical);
    expect(back.status).toBe(NeedStatus.Open);
    expect(back.getUncommittedEvents()).toHaveLength(0);
  });
});
