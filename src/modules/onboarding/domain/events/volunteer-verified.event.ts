export class VolunteerVerifiedEvent {
  constructor(
    public readonly volunteerId: string,
    public readonly phone: string,
  ) {}
}
