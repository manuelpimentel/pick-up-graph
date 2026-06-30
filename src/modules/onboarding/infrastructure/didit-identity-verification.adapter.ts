import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IdentityVerificationPort,
  VerificationSession,
} from '../application/ports/identity-verification.port';

// "Free KYC" workflow. Per-session config, NOT a secret and NOT an env var (didit guidance).
const WORKFLOW_ID = '58b5fb42-6179-4fe2-8db1-0b54bf1910eb';

// didit.me Create Session: POST /v3/session/ with x-api-key. Returns { session_id, url }.
@Injectable()
export class DiditIdentityVerificationAdapter implements IdentityVerificationPort {
  constructor(private readonly config: ConfigService) {}

  async createSession(vendorData: string): Promise<VerificationSession> {
    const base = (
      this.config.get<string>('DIDIT_BASE_URL') ?? 'https://verification.didit.me'
    ).replace(/\/+$/, '');

    const res = await fetch(`${base}/v3/session/`, {
      method: 'POST',
      headers: {
        'x-api-key': this.config.get<string>('DIDIT_API_KEY') ?? '',
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        workflow_id: WORKFLOW_ID,
        vendor_data: vendorData,
        callback: this.config.get<string>('DIDIT_CALLBACK_URL'),
      }),
    });

    if (!res.ok) {
      throw new Error(`didit create-session failed ${res.status}: ${await res.text()}`);
    }

    const data = (await res.json()) as { session_id: string; url: string };
    return { sessionId: data.session_id, verificationUrl: data.url };
  }
}
