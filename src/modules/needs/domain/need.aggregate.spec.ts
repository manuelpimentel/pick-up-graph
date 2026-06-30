import { Need } from './need.aggregate';
import { NeedStatus } from './need-status';
import { Urgency } from './urgency';
import { SupplyCategory } from '../../../shared/supply-category';
import { NeedPostedEvent } from './events/need-posted.event';
import { NeedFulfilledEvent } from './events/need-fulfilled.event';
import { InvalidNeedQuantityException } from './exceptions/invalid-need-quantity.exception';

describe('Need', () => {
  it('is posted as OPEN with its details', () => {
    const need = Need.post('hospital-1', SupplyCategory.Medicine, 50, Urgency.Critical);

    expect(need.status).toBe(NeedStatus.Open);
    expect(need.institutionLocationId).toBe('hospital-1');
    expect(need.category).toBe(SupplyCategory.Medicine);
    expect(need.quantity).toBe(50);
    expect(need.urgency).toBe(Urgency.Critical);
    expect(need.getUncommittedEvents()[0]).toBeInstanceOf(NeedPostedEvent);
  });

  it('rejects a non-positive quantity', () => {
    expect(() => Need.post('hospital-1', SupplyCategory.Water, 0, Urgency.Normal)).toThrow(
      InvalidNeedQuantityException,
    );
  });

  it('can be fulfilled, emitting NeedFulfilledEvent', () => {
    const need = Need.post('hospital-1', SupplyCategory.Water, 100, Urgency.Normal);
    need.commit();
    need.markFulfilled();

    expect(need.status).toBe(NeedStatus.Fulfilled);
    expect(need.getUncommittedEvents()[0]).toBeInstanceOf(NeedFulfilledEvent);
  });

  it('cannot be fulfilled twice', () => {
    const need = Need.post('hospital-1', SupplyCategory.Water, 100, Urgency.Normal);
    need.markFulfilled();
    expect(() => need.markFulfilled()).toThrow();
  });
});
