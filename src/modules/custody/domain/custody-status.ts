export enum CustodyStatus {
  Declared = 'DECLARED', // manifest created, not yet physically received
  InCustody = 'IN_CUSTODY', // held by a known party at a location
  AwaitingAcceptance = 'AWAITING_ACCEPTANCE', // released for handoff, not yet accepted
  Received = 'RECEIVED', // terminal — received at a destination institution, chain closed
}
