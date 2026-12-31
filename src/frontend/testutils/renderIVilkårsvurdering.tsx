import { Table } from '@navikt/ds-react';

import { BehandlingProvider } from '@sider/Fagsak/Behandling/BehandlingContext';
import { EkspanderbareVilkårResultatRaderProvider } from '@sider/Fagsak/Behandling/sider/Vilkårsvurdering/EkspanderbareVilkårResultatRaderContext';
import { VilkårsvurderingProvider } from '@sider/Fagsak/Behandling/sider/Vilkårsvurdering/VilkårsvurderingContext';
import { FagsakProvider } from '@sider/Fagsak/FagsakContext';
import type { QueryClient } from '@tanstack/react-query';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { render, TestProviders } from '@testutils/testrender';
import type { IBehandling } from '@typer/behandling';
import type { ReactElement, ReactNode } from 'react';

interface Options {
    behandling: IBehandling;
    queryClient?: QueryClient;
}

function Wrapper({ behandling, queryClient, children }: Options & { children: ReactNode }) {
    return (
        <TestProviders queryClient={queryClient}>
            <FagsakProvider fagsak={lagFagsak()}>
                <BehandlingProvider behandling={behandling}>
                    <VilkårsvurderingProvider>
                        <EkspanderbareVilkårResultatRaderProvider>
                            <Table>
                                <Table.Body>{children}</Table.Body>
                            </Table>
                        </EkspanderbareVilkårResultatRaderProvider>
                    </VilkårsvurderingProvider>
                </BehandlingProvider>
            </FagsakProvider>
        </TestProviders>
    );
}

export function renderIVilkårsvurdering(rad: ReactElement, { behandling, queryClient }: Options) {
    return render(rad, {
        wrapper: ({ children }) => (
            <Wrapper behandling={behandling} queryClient={queryClient}>
                {children}
            </Wrapper>
        ),
    });
}
