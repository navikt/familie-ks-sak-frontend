import { apiClient } from '@api/client/apiClient';
import { opprettTilbakekreving } from '@api/opprettTilbakekreving';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('opprettTilbakekreving', () => {
    test('skal sende forespørsel om opprettelse av tilbakekreving', async () => {
        const payload = { fagsakId: FAGSAK_ID };

        vi.mocked(apiClient.post).mockResolvedValueOnce(undefined);

        const svar = await opprettTilbakekreving(payload);

        expect(apiClient.post).toHaveBeenCalledTimes(1);
        expect(apiClient.post).toHaveBeenCalledWith({
            data: payload,
            url: `/familie-ks-sak/api/tilbakekreving/manuell`,
        });
        expect(svar).toBeUndefined();
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        const payload = { fagsakId: FAGSAK_ID };

        await expect(opprettTilbakekreving(payload)).rejects.toThrow('Noe gikk galt');
    });
});
