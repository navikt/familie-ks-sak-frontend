import { apiClient } from '@api/client/apiClient';
import { hentHistorikkinnslag } from '@api/hentHistorikkinnslag';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagHistorikkinnslagDto } from '@testutils/testdata/historikkinnslagTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        get: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentHistorikkinnslag', () => {
    test('skal sende GET-forespørsel for behandlingen og returnere historikkinnslagene', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        const historikkinnslag = [lagHistorikkinnslagDto({ behandlingId })];

        vi.mocked(apiClient.get).mockResolvedValueOnce(historikkinnslag);

        // Act
        const resultat = await hentHistorikkinnslag(behandlingId);

        // Assert
        expect(apiClient.get).toHaveBeenCalledExactlyOnceWith({
            url: `/familie-ks-sak/api/logg/${behandlingId}`,
        });
        expect(resultat).toBe(historikkinnslag);
    });

    test('skal kaste videre feilen dersom kallet feiler', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        const feil = new Error('Noe gikk galt');

        vi.mocked(apiClient.get).mockRejectedValueOnce(feil);

        // Act
        const resultat = hentHistorikkinnslag(behandlingId);

        // Assert
        await expect(resultat).rejects.toBe(feil);
    });
});
