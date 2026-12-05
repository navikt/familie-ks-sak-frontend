import { BehandlingProvider } from '@sider/Fagsak/Behandling/BehandlingContext';
import { BrukerProvider } from '@sider/Fagsak/BrukerContext';
import { FagsakProvider } from '@sider/Fagsak/FagsakContext';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagPersonResultat } from '@testutils/testdata/personResultatTestdata';
import { lagGrunnlagPerson, lagPerson } from '@testutils/testdata/personTestdata';
import { lagSaksbehandler } from '@testutils/testdata/saksbehandlerTestdata';
import { render, TestProviders } from '@testutils/testrender';
import { BehandlingSteg, type IBehandling } from '@typer/behandling';
import type { ReactNode } from 'react';
import { VilkårsvurderingContainer } from './VilkårsvurderingContainer';

function Wrapper({ behandling, children }: { behandling: IBehandling; children: ReactNode }) {
    return (
        <TestProviders
            // Ellers er siden i lesevisning, siden saksbehandleren ikke har tilgang til enheten
            saksbehandler={lagSaksbehandler({ harSuperbrukertilgang: true })}
            initialEntries={[
                { pathname: `/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering` },
            ]}
        >
            <FagsakProvider fagsak={lagFagsak()}>
                <BrukerProvider bruker={lagPerson()}>
                    <BehandlingProvider behandling={behandling}>{children}</BehandlingProvider>
                </BrukerProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

describe('Vilkårsvurdering', () => {
    // jsdom har verken matchMedia eller scrollIntoView, som siden bruker
    beforeAll(() => {
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => ({ addEventListener: vi.fn(), removeEventListener: vi.fn() }))
        );
        Element.prototype.scrollIntoView = vi.fn();
    });

    test('skal åpne en lukket person når man går til en feil hos den fra feiloppsummeringen', async () => {
        const person = lagGrunnlagPerson();
        // Bare en annen vurdering mangler, så personen starter lukket
        const behandling = lagBehandling({
            steg: BehandlingSteg.VILKÅRSVURDERING,
            personer: [person],
            personResultater: [
                lagPersonResultat({ personIdent: person.personIdent, andreVurderinger: [lagAnnenVurdering()] }),
            ],
        });
        const { user, screen } = render(<VilkårsvurderingContainer />, {
            wrapper: ({ children }) => <Wrapper behandling={behandling}>{children}</Wrapper>,
        });
        expect(screen.getByRole('button', { name: 'Vis vilkårsvurdering' })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Neste steg' }));
        await user.click(
            screen.getByRole('link', { name: "Et vilkår av typen 'Opplysningsplikt' er ikke fullstendig" })
        );

        expect(screen.getByRole('button', { name: 'Skjul vilkårsvurdering' })).toBeInTheDocument();
    });
});
