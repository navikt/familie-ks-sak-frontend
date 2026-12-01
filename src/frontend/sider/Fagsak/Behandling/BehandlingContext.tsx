import { useNavigerAutomatiskTilSideForBehandlingssteg } from '@hooks/useNavigerAutomatiskTilSideForBehandlingssteg';
import type { IBehandling } from '@typer/behandling';
import { createContext, type PropsWithChildren, useContext } from 'react';

interface Props extends PropsWithChildren {
    behandling: IBehandling;
}

interface BehandlingContextValue {
    behandling: IBehandling;
}

const BehandlingContext = createContext<BehandlingContextValue | undefined>(undefined);

export function BehandlingProvider({ behandling, children }: Props) {
    useNavigerAutomatiskTilSideForBehandlingssteg({ behandling });

    return <BehandlingContext.Provider value={{ behandling }}>{children}</BehandlingContext.Provider>;
}

export function useBehandlingContext() {
    const context = useContext(BehandlingContext);
    if (context === undefined) {
        throw new Error('useBehandlingContext må brukes innenfor en BehandlingProvider.');
    }
    return context;
}
