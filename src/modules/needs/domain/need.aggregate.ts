import { AggregateRoot } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { SupplyCategory } from '../../../shared/supply-category';
import { NeedStatus } from './need-status';
import { Urgency } from './urgency';
import { NeedPostedEvent } from './events/need-posted.event';
import { NeedFulfilledEvent } from './events/need-fulfilled.event';
import { InvalidNeedQuantityException } from './exceptions/invalid-need-quantity.exception';
import { InvalidNeedTransitionException } from './exceptions/invalid-need-transition.exception';

export class Need extends AggregateRoot {
  private constructor(
    private readonly _id: string,
    private readonly _institutionLocationId: string,
    private readonly _category: SupplyCategory,
    private readonly _quantity: number,
    private readonly _urgency: Urgency,
    private _status: NeedStatus,
  ) {
    super();
  }

  static post(
    institutionLocationId: string,
    category: SupplyCategory,
    quantity: number,
    urgency: Urgency,
  ): Need {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InvalidNeedQuantityException(quantity);
    }
    const need = new Need(
      randomUUID(),
      institutionLocationId,
      category,
      quantity,
      urgency,
      NeedStatus.Open,
    );
    need.apply(
      new NeedPostedEvent(need._id, institutionLocationId, category, quantity, urgency),
    );
    return need;
  }

  static reconstruct(
    id: string,
    institutionLocationId: string,
    category: SupplyCategory,
    quantity: number,
    urgency: Urgency,
    status: NeedStatus,
  ): Need {
    return new Need(id, institutionLocationId, category, quantity, urgency, status);
  }

  markFulfilled(): void {
    if (this._status !== NeedStatus.Open) {
      throw new InvalidNeedTransitionException(this._status, 'fulfil');
    }
    this._status = NeedStatus.Fulfilled;
    this.apply(new NeedFulfilledEvent(this._id));
  }

  get id(): string {
    return this._id;
  }
  get institutionLocationId(): string {
    return this._institutionLocationId;
  }
  get category(): SupplyCategory {
    return this._category;
  }
  get quantity(): number {
    return this._quantity;
  }
  get urgency(): Urgency {
    return this._urgency;
  }
  get status(): NeedStatus {
    return this._status;
  }
}
