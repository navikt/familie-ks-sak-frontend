import { ActionMenu } from '@navikt/ds-react';
import type { PropsWithChildren } from 'react';
import { describe, expect } from 'vitest';
import { BehandlingProvider } from '../../../../sider/Fagsak/Behandling/BehandlingContext';
import { FagsakProvider } from '../../../../sider/Fagsak/FagsakContext';
import { lagBehandling } from '../../../../testutils/testdata/behandlingTestdata';
import { lagFagsak } from '../../../../testutils/testdata/fagsakTestdata';
import { render, TestProviders } from '../../../../testutils/testrender';
import {
    BehandlingSteg,
    BehandlingStegStatus,
    BehandlingÅrsak,
    type IBehandling,
    SettPåVentÅrsak,
} from '../../../../typer/behandling';
import type { IMinimalFagsak } from '../../../../typer/fagsak';
import { LeggTilBarnPåBehandling } from './LeggTilBarnPåBehandling';

interface WrapperProps extends PropsWithChildren {
    fagsak?: IMinimalFagsak;
    behandling?: IBehandling;
}

function Wrapper({
    fagsak = lagFagsak(),
    behandling = lagBehandling({
        årsak: BehandlingÅrsak.NYE_OPPLYSNINGER,
        steg: BehandlingSteg.VILKÅRSVURDERING,
    }),
    children,
}: WrapperProps) {
    return (
        <TestProviders
            initialEntries={[{ pathname: `/fagsak/${fagsak.id}/${behandling.behandlingId}/vilkaarsvurdering` }]}
        >
            <FagsakProvider fagsak={fagsak}>
                <BehandlingProvider behandling={behandling}>
                    <ActionMenu open={true}>
                        <ActionMenu.Content>{children}</ActionMenu.Content>
                    </ActionMenu>
                </BehandlingProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

describe('LeggTilBarnPåBehandling', () => {
    test('skal rendre komponenten', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<LeggTilBarnPåBehandling åpneModal={åpneModal} />, { wrapper: Wrapper });
        expect(screen.getByRole('menuitem', { name: 'Legg til barn' })).toBeInTheDocument();
    });

    test('skal ikke rendre komponenten i lesevisning', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<LeggTilBarnPåBehandling åpneModal={åpneModal} />, {
            wrapper: props => (
                <Wrapper
                    {...props}
                    behandling={lagBehandling({
                        stegTilstand: [
                            {
                                behandlingSteg: BehandlingSteg.VILKÅRSVURDERING,
                                behandlingStegStatus: BehandlingStegStatus.VENTER,
                                frist: '2025-10-10',
                                årsak: SettPåVentÅrsak.AVVENTER_BEHANDLING,
                            },
                        ],
                        steg: BehandlingSteg.VILKÅRSVURDERING,
                        årsak: BehandlingÅrsak.NYE_OPPLYSNINGER,
                    })}
                />
            ),
        });
        expect(screen.queryByRole('menuitem', { name: 'Legg til barn' })).not.toBeInTheDocument();
    });

    test('skal ikke rendre komponenten hvis behandlingsårsaken er urelevant', () => {
        const åpneModal = vi.fn();
        const { screen } = render(<LeggTilBarnPåBehandling åpneModal={åpneModal} />, {
            wrapper: props => (
                <Wrapper
                    {...props}
                    behandling={lagBehandling({
                        årsak: BehandlingÅrsak.SØKNAD,
                    })}
                />
            ),
        });
        expect(screen.queryByRole('menuitem', { name: 'Legg til barn' })).not.toBeInTheDocument();
    });

    test('skal kunne åpne modal', async () => {
        const åpneModal = vi.fn();
        const { screen, user } = render(<LeggTilBarnPåBehandling åpneModal={åpneModal} />, { wrapper: Wrapper });
        const knapp = screen.getByRole('menuitem', { name: 'Legg til barn' });
        await user.click(knapp);
        expect(åpneModal).toHaveBeenCalledOnce();
    });
});
