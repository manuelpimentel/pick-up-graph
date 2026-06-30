import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('locations')
export class LocationOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  type!: string;

  @Column('double precision')
  lat!: number;

  @Column('double precision')
  lng!: number;
}
