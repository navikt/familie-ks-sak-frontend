import { RessursStatus } from '@api/client/apiClient';
import { hentFeatureToggles } from '@api/hentFeatureToggles';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { server } from '@testutils/mocks/node';
import { FeatureToggle } from '@typer/featureToggles';
import { HttpResponse, http } from 'msw';
import { describe, expect, test } from 'vitest';

describe('hentFeatureToggles', () => {
    test('skal sende POST-forespørsel med alle feature toggles og returnere resultatet', async () => {
        // Arrange
        const featureToggles = { [FeatureToggle.kanBehandleTekniskEndring]: true };

        let mottattPayload: unknown;

        server.use(
            http.post('/familie-ks-sak/api/featuretoggles', async ({ request }) => {
                mottattPayload = await request.json();
                return HttpResponse.json(byggSuksessRessurs(featureToggles));
            })
        );

        // Act
        const resultat = await hentFeatureToggles();

        // Assert
        expect(mottattPayload).toEqual(Object.values(FeatureToggle));
        expect(resultat).toEqual(featureToggles);
    });

    test('skal kaste ApiFeil når backend svarer med feilet ressurs', async () => {
        // Arrange
        server.use(
            http.post('/familie-ks-sak/api/featuretoggles', () => HttpResponse.json(byggFeiletRessurs('Noe gikk galt')))
        );

        // Act
        const resultat = hentFeatureToggles();

        // Assert
        await expect(resultat).rejects.toMatchObject({
            name: 'ApiFeil',
            message: 'Noe gikk galt',
            status: 200,
            ressursStatus: RessursStatus.FEILET,
        });
    });
});
