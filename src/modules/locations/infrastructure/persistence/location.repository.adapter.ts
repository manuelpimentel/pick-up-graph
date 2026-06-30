import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from '../../domain/location.aggregate';
import { LocationRepository } from '../../domain/ports/location.repository';
import { LocationOrmEntity } from './location.orm-entity';
import { LocationMapper } from './location.mapper';

@Injectable()
export class LocationRepositoryAdapter implements LocationRepository {
  constructor(
    @InjectRepository(LocationOrmEntity)
    private readonly repo: Repository<LocationOrmEntity>,
  ) {}

  async findById(id: string): Promise<Location | null> {
    return LocationMapper.toDomain(await this.repo.findOneBy({ id }));
  }

  async findAll(): Promise<Location[]> {
    return (await this.repo.find()).map((o) => LocationMapper.toDomain(o)!);
  }

  async save(location: Location): Promise<void> {
    await this.repo.save(LocationMapper.toOrm(location));
  }
}
