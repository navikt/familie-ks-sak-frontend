import { RessursStatus } from '@api/client/apiClient';
import { hentHistorikkinnslag } from '@api/hentHistorikkinnslag';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { server } from '@testutils/mocks/node';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagHistorikkinnslagDto } from '@testutils/testdata/historikkinnslagTestdata';
import { HttpResponse, http } from 'msw';
import { describe, expect, test } from 'vitest';

describe('hentHistorikkinnslag', () => {
    test('skal hente historikkinnslagene for behandlingen', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        const historikkinnslag = [lagHistorikkinnslagDto({ behandlingId })];

        server.use(
            http.get(`/familie-ks-sak/api/logg/${behandlingId}`, () =>
                HttpResponse.json(byggSuksessRessurs(historikkinnslag))
            )
        );

        // Act
        const resultat = await hentHistorikkinnslag(behandlingId);

        // Assert
        expect(resultat).toEqual(historikkinnslag);
    });

    test('skal kaste ApiFeil når backend svarer med feilet ressurs', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        server.use(
            http.get(`/familie-ks-sak/api/logg/${behandlingId}`, () =>
                HttpResponse.json(byggFeiletRessurs('Noe gikk galt'))
            )
        );

        // Act
        const resultat = hentHistorikkinnslag(behandlingId);

        // Assert
        await expect(resultat).rejects.toMatchObject({
            name: 'ApiFeil',
            message: 'Noe gikk galt',
            status: 200,
            ressursStatus: RessursStatus.FEILET,
        });
    });
});
