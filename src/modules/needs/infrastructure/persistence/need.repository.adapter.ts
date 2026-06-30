import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Need } from '../../domain/need.aggregate';
import { NeedStatus } from '../../domain/need-status';
import { NeedRepository } from '../../domain/ports/need.repository';
import { NeedOrmEntity } from './need.orm-entity';
import { NeedMapper } from './need.mapper';

@Injectable()
export class NeedRepositoryAdapter implements NeedRepository {
  constructor(
    @InjectRepository(NeedOrmEntity)
    private readonly repo: Repository<NeedOrmEntity>,
  ) {}

  async findById(id: string): Promise<Need | null> {
    return NeedMapper.toDomain(await this.repo.findOneBy({ id }));
  }

  async findOpen(): Promise<Need[]> {
    const rows = await this.repo.findBy({ status: NeedStatus.Open });
    return rows.map((r) => NeedMapper.toDomain(r)!);
  }

  async save(need: Need): Promise<void> {
    await this.repo.save(NeedMapper.toOrm(need));
  }
}
