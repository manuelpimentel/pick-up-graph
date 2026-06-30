import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { PostNeedCommand } from '../application/commands/post-need.command';
import { MarkNeedFulfilledCommand } from '../application/commands/mark-need-fulfilled.command';
import { PostNeedDto } from './need.dto';

@Controller('needs')
export class NeedsController {
  constructor(private readonly commandBus: CommandBus) {}

  // Institution reports a demand: category, quantity, urgency.
  @Post()
  async post(@Body() dto: PostNeedDto): Promise<{ id: string }> {
    const id = await this.commandBus.execute(
      new PostNeedCommand(dto.institutionLocationId, dto.category, dto.quantity, dto.urgency),
    );
    return { id };
  }

  @Post(':id/fulfill')
  @HttpCode(200)
  async fulfill(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new MarkNeedFulfilledCommand(id));
  }
}
