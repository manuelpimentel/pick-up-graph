import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Volunteer } from '../../domain/volunteer.aggregate';
import { VolunteerRepository } from '../../domain/ports/volunteer.repository';
import { VolunteerOrmEntity } from './volunteer.orm-entity';
import { VolunteerMapper } from './volunteer.mapper';

@Injectable()
export class VolunteerRepositoryAdapter implements VolunteerRepository {
  constructor(
    @InjectRepository(VolunteerOrmEntity)
    private readonly repo: Repository<VolunteerOrmEntity>,
  ) {}

  async findById(id: string): Promise<Volunteer | null> {
    return VolunteerMapper.toDomain(await this.repo.findOneBy({ id }));
  }

  async findByPhone(phone: string): Promise<Volunteer | null> {
    return VolunteerMapper.toDomain(await this.repo.findOneBy({ phone }));
  }

  async findBySessionId(sessionId: string): Promise<Volunteer | null> {
    return VolunteerMapper.toDomain(await this.repo.findOneBy({ sessionId }));
  }

  async save(volunteer: Volunteer): Promise<void> {
    await this.repo.save(VolunteerMapper.toOrm(volunteer));
  }
}
