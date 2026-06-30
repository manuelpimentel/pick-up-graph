import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterLocationCommand } from '../application/commands/register-location.command';
import { RegisterLocationDto } from './register-location.dto';

// Admin endpoint — organizers register the centers/institutions that anchor the chain.
@Controller('locations')
export class LocationsController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async register(@Body() dto: RegisterLocationDto): Promise<{ id: string }> {
    const id = await this.commandBus.execute(
      new RegisterLocationCommand(dto.name, dto.type, dto.lat, dto.lng),
    );
    return { id };
  }
}
