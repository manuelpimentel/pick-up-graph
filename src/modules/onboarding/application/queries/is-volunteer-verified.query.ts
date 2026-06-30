// Cross-context read: lets other contexts (custody) ask whether a phone belongs to a
// verified volunteer, without reaching into onboarding's internals.
export class IsVolunteerVerifiedQuery {
  constructor(public readonly phone: string) {}
}
