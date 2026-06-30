export const IDENTITY_VERIFICATION_PORT = Symbol('IdentityVerificationPort');

export interface VerificationSession {
  sessionId: string;
  verificationUrl: string;
}

// Outbound gateway to the KYC provider (didit.me). vendorData ties the session back to our volunteer.
export interface IdentityVerificationPort {
  createSession(vendorData: string): Promise<VerificationSession>;
}
