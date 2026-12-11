import { RessursStatus } from '@api/client/apiClient';
import { opprettFagsak } from '@api/opprettFagsak';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { server } from '@testutils/mocks/node';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { HttpResponse, http } from 'msw';
import { describe, expect, test } from 'vitest';

const payload = { personIdent: '12345678910' };

describe('opprettFagsak', () => {
    test('skal sende POST-forespørsel med personident og returnere opprettet fagsak', async () => {
        // Arrange
        const fagsak = lagFagsak();

        let mottattPayload: unknown;

        server.use(
            http.post('/familie-ks-sak/api/fagsaker', async ({ request }) => {
                mottattPayload = await request.json();
                return HttpResponse.json(byggSuksessRessurs(fagsak));
            })
        );

        // Act
        const resultat = await opprettFagsak(payload);

        // Assert
        expect(mottattPayload).toEqual(payload);
        expect(resultat).toEqual(fagsak);
    });

    test('skal kaste ApiFeil når backend svarer med feilet ressurs', async () => {
        // Arrange
        server.use(
            http.post('/familie-ks-sak/api/fagsaker', () => HttpResponse.json(byggFeiletRessurs('Noe gikk galt')))
        );

        // Act
        const resultat = opprettFagsak(payload);

        // Assert
        await expect(resultat).rejects.toMatchObject({
            name: 'ApiFeil',
            message: 'Noe gikk galt',
            status: 200,
            ressursStatus: RessursStatus.FEILET,
        });
    });
});
