import { oppdaterVilkårResultat } from '@api/oppdaterVilkårResultat';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IEndreVilkårResultat } from '@typer/vilkår';

interface Parameters {
    behandlingId: BehandlingId;
    endreVilkårResultat: IEndreVilkårResultat;
}

type Options = Omit<UseMutationOptions<IBehandling, DefaultError, Parameters>, 'mutationFn'>;

export function useOppdaterVilkårResultat(options?: Options) {
    return useMutation({
        mutationFn: ({ behandlingId, endreVilkårResultat }: Parameters) =>
            oppdaterVilkårResultat(behandlingId, endreVilkårResultat),
        ...options,
    });
}
