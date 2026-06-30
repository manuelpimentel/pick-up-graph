import { Inject } from '@nestjs/common';
import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Location } from '../../domain/location.aggregate';
import { GeoPoint } from '../../domain/value-objects/geo-point';
import {
  LOCATION_REPOSITORY,
  LocationRepository,
} from '../../domain/ports/location.repository';
import { RegisterLocationCommand } from './register-location.command';

@CommandHandler(RegisterLocationCommand)
export class RegisterLocationHandler implements ICommandHandler<RegisterLocationCommand, string> {
  constructor(
    @Inject(LOCATION_REPOSITORY) private readonly repo: LocationRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute({ name, type, lat, lng }: RegisterLocationCommand): Promise<string> {
    const location = this.publisher.mergeObjectContext(
      Location.register(name, type, GeoPoint.create(lat, lng)),
    );
    await this.repo.save(location);
    location.commit();
    return location.id;
  }
}
