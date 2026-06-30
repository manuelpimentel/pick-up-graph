export const HOLDER_VERIFICATION_PORT = Symbol('HolderVerificationPort');

// Outbound: is this holder a verified volunteer? Implemented via an onboarding query (ACL).
export interface HolderVerificationPort {
  isVerified(holderId: string): Promise<boolean>;
}
