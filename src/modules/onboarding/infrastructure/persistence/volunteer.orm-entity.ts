import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('volunteers')
export class VolunteerOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column()
  phone!: string;

  @Column()
  status!: string;

  @Index()
  @Column({ type: 'varchar', nullable: true })
  sessionId!: string | null;
}
