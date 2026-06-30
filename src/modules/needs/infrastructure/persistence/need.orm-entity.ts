import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('needs')
export class NeedOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Index()
  @Column()
  institutionLocationId!: string;

  @Column()
  category!: string;

  @Column('int')
  quantity!: number;

  @Column()
  urgency!: string;

  @Index()
  @Column()
  status!: string;
}
