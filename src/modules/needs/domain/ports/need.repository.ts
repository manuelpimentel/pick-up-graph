import { Need } from '../need.aggregate';

export const NEED_REPOSITORY = Symbol('NeedRepository');

export interface NeedRepository {
  findById(id: string): Promise<Need | null>;
  findOpen(): Promise<Need[]>;
  save(need: Need): Promise<void>;
}
