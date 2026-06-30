import { Volunteer } from '../volunteer.aggregate';

export const VOLUNTEER_REPOSITORY = Symbol('VolunteerRepository');

export interface VolunteerRepository {
  findById(id: string): Promise<Volunteer | null>;
  findByPhone(phone: string): Promise<Volunteer | null>;
  findBySessionId(sessionId: string): Promise<Volunteer | null>;
  save(volunteer: Volunteer): Promise<void>;
}
