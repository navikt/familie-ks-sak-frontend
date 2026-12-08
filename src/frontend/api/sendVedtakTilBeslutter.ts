import type { FamilieRequest } from '@navikt/familie-http/dist/HttpProvider';
import type { BehandlingId, IBehandling } from '@typer/behandling';

import { RessursResolver } from '../utils/ressursResolver';

interface Parameters {
    behandlingId: BehandlingId;
    behandlendeEnhet: string;
}

export async function sendVedtakTilBeslutter(request: FamilieRequest, parameters: Parameters) {
    const { behandlingId, behandlendeEnhet } = parameters;
    const ressurs = await request<void, IBehandling>({
        method: 'POST',
        url: `/familie-ks-sak/api/behandlinger/${behandlingId}/steg/foreslå-vedtak?behandlendeEnhet=${behandlendeEnhet}`,
    });
    return RessursResolver.resolveToPromise(ressurs);
}
