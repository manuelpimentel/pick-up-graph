export class VolunteerRegisteredEvent {
  constructor(
    public readonly volunteerId: string,
    public readonly phone: string,
  ) {}
}
