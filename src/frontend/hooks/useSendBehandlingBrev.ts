import { sendBehandlingBrev } from '@api/sendBehandlingBrev';
import { mutationKeys } from '@hooks/keys/mutationKeys';
import { type DefaultError, type UseMutationOptions, useMutation } from '@tanstack/react-query';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IManueltBrevRequestPåBehandling } from '@typer/dokument';

type Options = Omit<
    UseMutationOptions<IBehandling, DefaultError, IManueltBrevRequestPåBehandling>,
    'mutationKey' | 'mutationFn'
>;

export function useSendBehandlingBrev(behandlingId: BehandlingId, options?: Options) {
    return useMutation({
        mutationKey: mutationKeys.sendBehandlingBrev(behandlingId),
        mutationFn: (payload: IManueltBrevRequestPåBehandling) => sendBehandlingBrev(behandlingId, payload),
        ...options,
    });
}
