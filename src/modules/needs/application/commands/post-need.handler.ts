import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Need } from '../../domain/need.aggregate';
import { NEED_REPOSITORY, NeedRepository } from '../../domain/ports/need.repository';
import { PostNeedCommand } from './post-need.command';

@CommandHandler(PostNeedCommand)
export class PostNeedHandler implements ICommandHandler<PostNeedCommand, string> {
  constructor(
    @Inject(NEED_REPOSITORY) private readonly repo: NeedRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({
    institutionLocationId,
    category,
    quantity,
    urgency,
  }: PostNeedCommand): Promise<string> {
    const need = this.publisher.mergeObjectContext(
      Need.post(institutionLocationId, category, quantity, urgency),
    );
    await this.repo.save(need);
    need.commit();
    return need.id;
  }
}
