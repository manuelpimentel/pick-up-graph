import { Volunteer } from '../../domain/volunteer.aggregate';
import { VerificationStatus } from '../../domain/verification-status';
import { VolunteerOrmEntity } from './volunteer.orm-entity';

export class VolunteerMapper {
  static toDomain(orm: VolunteerOrmEntity | null): Volunteer | null {
    if (!orm) return null;
    return Volunteer.reconstruct(
      orm.id,
      orm.phone,
      orm.status as VerificationStatus,
      orm.sessionId,
    );
  }

  static toOrm(v: Volunteer): VolunteerOrmEntity {
    const orm = new VolunteerOrmEntity();
    orm.id = v.id;
    orm.phone = v.phone;
    orm.status = v.status;
    orm.sessionId = v.sessionId;
    return orm;
  }
}
