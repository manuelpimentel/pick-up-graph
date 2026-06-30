import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { NEED_REPOSITORY, NeedRepository } from '../../domain/ports/need.repository';
import { NeedNotFoundException } from '../../domain/exceptions/need-not-found.exception';
import { MarkNeedFulfilledCommand } from './mark-need-fulfilled.command';

@CommandHandler(MarkNeedFulfilledCommand)
export class MarkNeedFulfilledHandler implements ICommandHandler<MarkNeedFulfilledCommand> {
  constructor(
    @Inject(NEED_REPOSITORY) private readonly repo: NeedRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ needId }: MarkNeedFulfilledCommand): Promise<void> {
    const found = await this.repo.findById(needId);
    if (!found) throw new NeedNotFoundException(needId);

    const need = this.publisher.mergeObjectContext(found);
    need.markFulfilled();

    await this.repo.save(need);
    need.commit();
  }
}
