import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchSchemaFromEndpoint } from '../../src/utils/schema';

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('fetchSchemaFromEndpoint Basic auth encoding', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('encodes non-Latin-1 credentials as UTF-8', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });

    await expect(
      fetchSchemaFromEndpoint({
        url: 'http://localhost:8081/schemajson',
        username: 'üser',
        password: 'pässwörd€',
      })
    ).resolves.toBeDefined();

    const expected = Buffer.from('üser:pässwörd€', 'utf8').toString('base64');
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8081/schemajson',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Basic ${expected}`,
        }),
      })
    );
  });
});
