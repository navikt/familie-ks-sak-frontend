import { queryKeys } from '@hooks/keys/queryKeys';
import { TidslinjeProvider } from '@komponenter/Tidslinje/TidslinjeContext';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import type { QueryClient } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagQueryClient } from '@testutils/queryClient';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagEndretUtbetalingAndel } from '@testutils/testdata/endretUtbetalingAndelTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { lagSaksbehandler } from '@testutils/testdata/saksbehandlerTestdata';
import { render, TestProviders } from '@testutils/testrender';
import { BehandlingSteg, type IBehandling } from '@typer/behandling';
import { PersonType } from '@typer/person';
import { IEndretUtbetalingAndelÅrsak, type IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';
import { HttpResponse, http } from 'msw';
import type { ReactNode } from 'react';
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { FagsakProvider } from '../../../FagsakContext';
import { BehandlingProvider } from '../../BehandlingContext';
import Behandlingsresultat from './Behandlingsresultat';

const barnIdent = '12345678910';

const fagsak = lagFagsak();

const behandling = lagBehandling({
    steg: BehandlingSteg.BEHANDLINGSRESULTAT,
    personer: [lagGrunnlagPerson({ personIdent: barnIdent, type: PersonType.BARN, navn: 'Barn Barnesen' })],
});

const endretUtbetalingAndelerUrl = `/familie-ks-sak/api/endretutbetalingandel/behandling/${behandling.behandlingId}`;

function Wrapper({ queryClient, children }: { queryClient: QueryClient; children: ReactNode }) {
    return (
        <TestProviders
            queryClient={queryClient}
            saksbehandler={lagSaksbehandler({ harSuperbrukertilgang: true })}
            initialEntries={[{ pathname: `/fagsak/${fagsak.id}/${behandling.behandlingId}/tilkjent-ytelse` }]}
        >
            <FagsakProvider fagsak={fagsak}>
                <BehandlingProvider behandling={behandling}>
                    <TidslinjeProvider>{children}</TidslinjeProvider>
                </BehandlingProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

function renderBehandlingsresultat(queryClient = lagQueryClient()) {
    return render(<Behandlingsresultat />, {
        wrapper: ({ children }) => <Wrapper queryClient={queryClient}>{children}</Wrapper>,
    });
}

function mockEndretUtbetalingAndeler(endretUtbetalingAndeler: IRestEndretUtbetalingAndel[]) {
    server.use(
        http.get(endretUtbetalingAndelerUrl, () =>
            HttpResponse.json(byggSuksessRessurs<IRestEndretUtbetalingAndel[]>(endretUtbetalingAndeler))
        )
    );
}

describe('Behandlingsresultat', () => {
    beforeAll(() => {
        Element.prototype.scrollIntoView = vi.fn();
    });

    beforeEach(() => {
        server.use(
            http.get(
                `/familie-ks-sak/api/behandlinger/${behandling.behandlingId}/personer-med-ugyldig-etterbetalingsperiode`,
                () => HttpResponse.json(byggSuksessRessurs<string[]>([]))
            )
        );
    });

    test('skal vise endrede utbetalingsperioder hentet fra eget endepunkt', async () => {
        // Arrange
        mockEndretUtbetalingAndeler([lagEndretUtbetalingAndel({ personIdenter: [barnIdent] })]);

        // Act
        const { screen } = renderBehandlingsresultat();

        // Assert
        expect(await screen.findByRole('heading', { name: 'Endrede utbetalingsperioder' })).toBeInTheDocument();
        expect(screen.getByRole('row', { name: /Barn Barnesen/ })).toBeInTheDocument();
    });

    test('skal ikke vise tabellen når behandlingen ikke har endrede utbetalingsperioder', async () => {
        // Arrange
        mockEndretUtbetalingAndeler([]);
        const queryClient = lagQueryClient();

        // Act
        const { screen } = renderBehandlingsresultat(queryClient);

        // Assert
        await waitFor(() =>
            expect(queryClient.getQueryData(queryKeys.endretUtbetalingAndeler(behandling.behandlingId))).toEqual([])
        );
        expect(screen.queryByRole('heading', { name: 'Endrede utbetalingsperioder' })).not.toBeInTheDocument();
    });

    test('skal vise feilmelding når endrede utbetalingsperioder ikke kan hentes', async () => {
        // Arrange
        server.use(http.get(endretUtbetalingAndelerUrl, () => HttpResponse.json(byggFeiletRessurs('Noe gikk galt'))));

        // Act
        const { screen } = renderBehandlingsresultat();

        // Assert
        expect(await screen.findByText('Klarte ikke å hente endrede utbetalingsperioder')).toBeInTheDocument();
        expect(screen.getByText(/Noe gikk galt/)).toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Endrede utbetalingsperioder' })).not.toBeInTheDocument();
    });

    test('skal hente endrede utbetalingsperioder på nytt og vise den nye perioden åpen etter oppretting', async () => {
        // Arrange
        let endretUtbetalingAndeler: IRestEndretUtbetalingAndel[] = [];

        server.use(
            http.get(endretUtbetalingAndelerUrl, () =>
                HttpResponse.json(byggSuksessRessurs<IRestEndretUtbetalingAndel[]>(endretUtbetalingAndeler))
            ),
            http.post(`/familie-ks-sak/api/endretutbetalingandel/${behandling.behandlingId}`, () => {
                endretUtbetalingAndeler = [{ id: 10, erTilknyttetAndeler: false }];
                return HttpResponse.json(byggSuksessRessurs<IBehandling>(behandling));
            })
        );

        const { screen, user } = renderBehandlingsresultat();

        // Act
        await user.click(await screen.findByRole('button', { name: 'Endre utbetalingsperiode' }));

        // Assert
        expect(await screen.findByRole('heading', { name: 'Endrede utbetalingsperioder' })).toBeInTheDocument();
        expect(screen.getByText('Ikke satt')).toBeInTheDocument();
        expect(screen.getByRole('radio', { name: 'Perioden skal utbetales' })).not.toBeChecked();
        expect(screen.getByRole('button', { name: 'Bekreft' })).toBeInTheDocument();
    });

    test('skal hente endrede utbetalingsperioder på nytt etter lagring', async () => {
        // Arrange
        let endretUtbetalingAndeler: IRestEndretUtbetalingAndel[] = [
            lagEndretUtbetalingAndel({
                id: 10,
                personIdenter: [barnIdent],
                prosent: 100,
                årsak: IEndretUtbetalingAndelÅrsak.ETTERBETALING_3MND,
            }),
        ];

        server.use(
            http.get(endretUtbetalingAndelerUrl, () =>
                HttpResponse.json(byggSuksessRessurs<IRestEndretUtbetalingAndel[]>(endretUtbetalingAndeler))
            ),
            http.put<never, IRestEndretUtbetalingAndel>(
                `/familie-ks-sak/api/endretutbetalingandel/${behandling.behandlingId}/10`,
                async ({ request }) => {
                    endretUtbetalingAndeler = [{ ...(await request.json()), erTilknyttetAndeler: true }];
                    return HttpResponse.json(byggSuksessRessurs<IBehandling>(behandling));
                }
            )
        );

        const { screen, user } = renderBehandlingsresultat();

        // Act
        await user.click(await screen.findByRole('button', { name: /vis mer/i }));
        await user.click(screen.getByRole('radio', { name: 'Perioden skal ikke utbetales' }));
        await user.click(screen.getByRole('button', { name: 'Bekreft' }));

        // Assert
        expect(await screen.findByRole('cell', { name: 'Nei' })).toBeInTheDocument();
        expect(screen.queryByRole('cell', { name: 'Ja - Full utbetaling' })).not.toBeInTheDocument();
    });

    test('skal hente endrede utbetalingsperioder på nytt etter sletting', async () => {
        // Arrange
        let endretUtbetalingAndeler: IRestEndretUtbetalingAndel[] = [
            lagEndretUtbetalingAndel({ id: 10, personIdenter: [barnIdent] }),
        ];

        server.use(
            http.get(endretUtbetalingAndelerUrl, () =>
                HttpResponse.json(byggSuksessRessurs<IRestEndretUtbetalingAndel[]>(endretUtbetalingAndeler))
            ),
            http.delete(`/familie-ks-sak/api/endretutbetalingandel/${behandling.behandlingId}/10`, () => {
                endretUtbetalingAndeler = [];
                return HttpResponse.json(byggSuksessRessurs<IBehandling>(behandling));
            })
        );

        const { screen, user } = renderBehandlingsresultat();

        // Act
        await user.click(await screen.findByRole('button', { name: /vis mer/i }));
        await user.click(screen.getByRole('button', { name: 'Fjern periode' }));

        // Assert
        await waitFor(() =>
            expect(screen.queryByRole('heading', { name: 'Endrede utbetalingsperioder' })).not.toBeInTheDocument()
        );
    });
});
