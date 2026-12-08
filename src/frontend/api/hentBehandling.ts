import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface PathParams {
    behandlingId: BehandlingId;
}

export async function hentBehandling(pathParams: PathParams): Promise<IBehandling> {
    const { behandlingId } = pathParams;
    return apiClient.get<void, IBehandling>({
        url: `/familie-ks-sak/api/behandlinger/${behandlingId}`,
    });
}
