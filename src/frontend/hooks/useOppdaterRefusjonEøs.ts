import { useHttp } from '@navikt/familie-http';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId } from '@typer/behandling';
import type { IRestRefusjonEøs } from '@typer/refusjon-eøs';
import { type OppdaterRefusjonEøsPayload, oppdaterRefusjonEøs } from '../api/oppdaterRefusjonEøs';

interface Parameters {
    behandlingId: BehandlingId;
    refusjonEøsId: number;
    payload: OppdaterRefusjonEøsPayload;
}

type Options = Omit<UseMutationOptions<IRestRefusjonEøs[], DefaultError, Parameters>, 'mutationFn'>;

export function useOppdaterRefusjonEøs(options: Options = {}) {
    const { request } = useHttp();
    return useMutation({
        mutationFn: (parameters: Parameters) => {
            const { behandlingId, refusjonEøsId, payload } = parameters;
            return oppdaterRefusjonEøs(request, behandlingId, refusjonEøsId, payload);
        },
        ...options,
    });
}
