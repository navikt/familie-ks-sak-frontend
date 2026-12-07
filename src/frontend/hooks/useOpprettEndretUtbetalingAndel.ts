import { opprettEndretUtbetalingAndel } from '@api/opprettEndretUtbetalingAndel';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface Parameters {
    behandlingId: BehandlingId;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, Parameters>, 'mutationFn'>;

export function useOpprettEndretUtbetalingAndel(options?: Options) {
    return useMutation({
        mutationFn: (parameters: Parameters) => {
            const { behandlingId } = parameters;
            return opprettEndretUtbetalingAndel(behandlingId);
        },
        ...options,
    });
}
