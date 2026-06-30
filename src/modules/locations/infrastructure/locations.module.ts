import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LOCATION_REPOSITORY } from '../domain/ports/location.repository';
import { RegisterLocationHandler } from '../application/commands/register-location.handler';
import { GetLocationsHandler } from '../application/queries/get-locations.handler';
import { LocationOrmEntity } from './persistence/location.orm-entity';
import { LocationRepositoryAdapter } from './persistence/location.repository.adapter';
import { LocationsController } from './locations.controller';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([LocationOrmEntity])],
  controllers: [LocationsController],
  providers: [
    RegisterLocationHandler,
    GetLocationsHandler,
    { provide: LOCATION_REPOSITORY, useClass: LocationRepositoryAdapter },
  ],
  // Exported so the custody context can resolve a location when a parcel is scanned there.
  exports: [LOCATION_REPOSITORY],
})
export class LocationsModule {}
