import type { FamilieRequest } from '@navikt/familie-http/dist/HttpProvider';

import type { BehandlingId, IBehandling } from '../typer/behandling';
import { RessursResolver } from '../utils/ressursResolver';

export interface OppdaterEndringstidspunktPayload {
    overstyrtEndringstidspunkt: string;
    behandlingId: BehandlingId;
}

export async function oppdaterEndringstidspunkt(
    request: FamilieRequest,
    endringstidspunkt: string,
    behandlingId: BehandlingId
) {
    const ressurs = await request<OppdaterEndringstidspunktPayload, IBehandling>({
        method: 'PUT',
        data: {
            overstyrtEndringstidspunkt: endringstidspunkt,
            behandlingId: behandlingId,
        },
        url: `/familie-ks-sak/api/vedtaksperioder/endringstidspunkt`,
        påvirkerSystemLaster: false,
    });
    return RessursResolver.resolveToPromise(ressurs);
}
