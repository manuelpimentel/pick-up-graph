import { ConfigService } from '@nestjs/config';
import { DiditIdentityVerificationAdapter } from './didit-identity-verification.adapter';

describe('DiditIdentityVerificationAdapter', () => {
  const config = new ConfigService({
    DIDIT_BASE_URL: 'https://verification.didit.me',
    DIDIT_API_KEY: 'key-1',
    DIDIT_CALLBACK_URL: 'https://app/done',
  });
  const WORKFLOW_ID = '58b5fb42-6179-4fe2-8db1-0b54bf1910eb';

  afterEach(() => jest.restoreAllMocks());

  it('posts a create-session request and maps the response', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch' as any)
      .mockResolvedValue({
        ok: true,
        json: async () => ({ session_id: 'sess-9', url: 'https://verify/sess-9' }),
      } as any);

    const adapter = new DiditIdentityVerificationAdapter(config);
    const session = await adapter.createSession('vol-123');

    expect(session).toEqual({ sessionId: 'sess-9', verificationUrl: 'https://verify/sess-9' });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://verification.didit.me/v3/session/');
    expect((init as any).headers['x-api-key']).toBe('key-1');
    expect(JSON.parse((init as any).body)).toEqual({
      workflow_id: WORKFLOW_ID,
      vendor_data: 'vol-123',
      callback: 'https://app/done',
    });
  });

  it('throws when didit returns an error', async () => {
    jest.spyOn(global, 'fetch' as any).mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => 'bad workflow',
    } as any);

    const adapter = new DiditIdentityVerificationAdapter(config);
    await expect(adapter.createSession('vol-123')).rejects.toThrow(/422/);
  });
});
