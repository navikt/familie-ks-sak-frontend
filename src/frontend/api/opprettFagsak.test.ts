import { apiClient } from '@api/client/apiClient';
import { opprettFagsak } from '@api/opprettFagsak';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const payload = { personIdent: '12345678910' };

describe('opprettFagsak', () => {
    test('skal sende POST-forespørsel med personident og returnere opprettet fagsak', async () => {
        // Arrange
        const fagsak = lagFagsak();

        vi.mocked(apiClient.post).mockResolvedValueOnce(fagsak);

        // Act
        const resultat = await opprettFagsak(payload);

        // Assert
        expect(apiClient.post).toHaveBeenCalledExactlyOnceWith({
            url: '/familie-ks-sak/api/fagsaker',
            data: payload,
        });
        expect(resultat).toBe(fagsak);
    });

    test('skal kaste videre feilen dersom kallet feiler', async () => {
        // Arrange
        const feil = new Error('Noe gikk galt');

        vi.mocked(apiClient.post).mockRejectedValueOnce(feil);

        // Act
        const resultat = opprettFagsak(payload);

        // Assert
        await expect(resultat).rejects.toBe(feil);
    });
});
