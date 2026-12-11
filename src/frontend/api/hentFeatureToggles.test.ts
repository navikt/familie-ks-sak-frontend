import { apiClient } from '@api/client/apiClient';
import { hentFeatureToggles } from '@api/hentFeatureToggles';
import { FeatureToggle } from '@typer/featureToggles';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('hentFeatureToggles', () => {
    test('skal sende POST-forespørsel med alle feature toggles og returnere resultatet', async () => {
        // Arrange
        const featureToggles = { [FeatureToggle.kanBehandleTekniskEndring]: true };
        vi.mocked(apiClient.post).mockResolvedValueOnce(featureToggles);

        // Act
        const resultat = await hentFeatureToggles();

        // Assert
        expect(apiClient.post).toHaveBeenCalledExactlyOnceWith({
            url: '/familie-ks-sak/api/featuretoggles',
            data: Object.values(FeatureToggle),
        });
        expect(resultat).toBe(featureToggles);
    });

    test('skal kaste videre feilen dersom kallet feiler', async () => {
        // Arrange
        const feil = new Error('Noe gikk galt');
        vi.mocked(apiClient.post).mockRejectedValueOnce(feil);

        // Act
        const resultat = hentFeatureToggles();

        // Assert
        await expect(resultat).rejects.toBe(feil);
    });
});
