import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { renderHook, waitFor } from '@testing-library/react';
import { skruPåAlleToggles } from '@testutils/mocks/handlers/featureToggleHandlers';
import { server } from '@testutils/mocks/node';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagHistorikkinnslagDto } from '@testutils/testdata/historikkinnslagTestdata';
import { lagSaksbehandler } from '@testutils/testdata/saksbehandlerTestdata';
import { TestProviders } from '@testutils/testrender';
import { FeatureToggle } from '@typer/featureToggles';
import { LoggType } from '@typer/logg';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { describe, expect, test } from 'vitest';

import { useHentHistorikkinnslag } from './useHentHistorikkinnslag';

const VEILEDER_GRUPPE = '71f503a2-c28f-4394-a05a-8da263ceca4a';

const saksbehandlerUtenSkrivetilgang = lagSaksbehandler({ groups: [VEILEDER_GRUPPE], harSkrivetilgang: false });

function Wrapper({ children }: PropsWithChildren) {
    return (
        <TestProviders
            featureToggles={{ ...skruPåAlleToggles(), [FeatureToggle.skalObfuskereData]: true }}
            saksbehandler={saksbehandlerUtenSkrivetilgang}
        >
            {children}
        </TestProviders>
    );
}

describe('useHentHistorikkinnslag', () => {
    test('skal hente historikkinnslag for behandlingen og mappe dem til visningsformat', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        server.use(
            http.get(`/familie-ks-sak/api/logg/${behandlingId}`, () =>
                HttpResponse.json(byggSuksessRessurs([lagHistorikkinnslagDto({ behandlingId })]))
            )
        );

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: TestProviders });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([
            {
                id: '1',
                dato: '01.01.26 12:00',
                utførtAv: 'Sak Saksbehandler',
                rolle: 'SAKSBEHANDLER',
                tittel: 'Brevmottaker lagt til',
                beskrivelse: 'Brevmottaker Brevmottakersen',
            },
        ]);
    });

    test('skal fjerne teksten på brevmottakerinnslag når data skal obfuskeres', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        server.use(
            http.get('/user/profile', () => HttpResponse.json(saksbehandlerUtenSkrivetilgang)),
            http.get(`/familie-ks-sak/api/logg/${behandlingId}`, () =>
                HttpResponse.json(
                    byggSuksessRessurs([
                        lagHistorikkinnslagDto({
                            id: 1,
                            behandlingId,
                        }),
                        lagHistorikkinnslagDto({
                            id: 2,
                            behandlingId,
                            type: LoggType.BEHANDLING_OPPRETTET,
                            tekst: 'Behandlingen er opprettet',
                        }),
                    ])
                )
            )
        );

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data?.map(innslag => innslag.beskrivelse)).toEqual(['', 'Behandlingen er opprettet']);
    });

    test('skal sette error dersom kallet feiler', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        server.use(
            http.get(`/familie-ks-sak/api/logg/${behandlingId}`, () =>
                HttpResponse.json(byggFeiletRessurs('Noe gikk galt'))
            )
        );

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: TestProviders });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
