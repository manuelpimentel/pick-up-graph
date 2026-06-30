import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Parcel } from '../../domain/parcel.aggregate';
import { CustodyStatus } from '../../domain/custody-status';
import { ParcelRepository } from '../../domain/ports/parcel.repository';
import { ParcelOrmEntity } from './parcel.orm-entity';
import { ParcelMapper } from './parcel.mapper';

@Injectable()
export class ParcelRepositoryAdapter implements ParcelRepository {
  constructor(
    @InjectRepository(ParcelOrmEntity)
    private readonly repo: Repository<ParcelOrmEntity>,
  ) {}

  async findById(id: string): Promise<Parcel | null> {
    return ParcelMapper.toDomain(await this.repo.findOneBy({ id }));
  }

  async findByLocator(locator: string): Promise<Parcel | null> {
    return ParcelMapper.toDomain(await this.repo.findOneBy({ locator }));
  }

  async findInCustody(): Promise<Parcel[]> {
    const rows = await this.repo.findBy({
      status: In([CustodyStatus.InCustody, CustodyStatus.AwaitingAcceptance]),
    });
    return rows.map((r) => ParcelMapper.toDomain(r)!);
  }

  async save(parcel: Parcel): Promise<void> {
    await this.repo.save(ParcelMapper.toOrm(parcel));
  }
}
