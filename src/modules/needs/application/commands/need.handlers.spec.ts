import { PostNeedHandler } from './post-need.handler';
import { PostNeedCommand } from './post-need.command';
import { MarkNeedFulfilledHandler } from './mark-need-fulfilled.handler';
import { MarkNeedFulfilledCommand } from './mark-need-fulfilled.command';
import { NeedStatus } from '../../domain/need-status';
import { Urgency } from '../../domain/urgency';
import { SupplyCategory } from '../../../../shared/supply-category';
import { NeedNotFoundException } from '../../domain/exceptions/need-not-found.exception';
import { InMemoryNeeds, fakePublisher } from '../../test-support/in-memory-needs';

describe('need handlers', () => {
  it('posts an open need and returns its id', async () => {
    const repo = new InMemoryNeeds();
    const id = await new PostNeedHandler(repo, fakePublisher).execute(
      new PostNeedCommand('hospital-1', SupplyCategory.Medicine, 50, Urgency.Critical),
    );

    const open = await repo.findOpen();
    expect(open).toHaveLength(1);
    expect(open[0].id).toBe(id);
    expect(open[0].quantity).toBe(50);
  });

  it('marks a need fulfilled, removing it from the open list', async () => {
    const repo = new InMemoryNeeds();
    const id = await new PostNeedHandler(repo, fakePublisher).execute(
      new PostNeedCommand('hospital-1', SupplyCategory.Water, 100, Urgency.Normal),
    );

    await new MarkNeedFulfilledHandler(repo, fakePublisher).execute(
      new MarkNeedFulfilledCommand(id),
    );

    expect((await repo.findById(id))!.status).toBe(NeedStatus.Fulfilled);
    expect(await repo.findOpen()).toHaveLength(0);
  });

  it('throws when fulfilling an unknown need', async () => {
    const repo = new InMemoryNeeds();
    await expect(
      new MarkNeedFulfilledHandler(repo, fakePublisher).execute(
        new MarkNeedFulfilledCommand('nope'),
      ),
    ).rejects.toThrow(NeedNotFoundException);
  });
});
