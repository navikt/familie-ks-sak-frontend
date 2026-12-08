import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { IManueltBrevRequestPåBehandling } from '@typer/dokument';

interface PathParams {
    behandlingId: BehandlingId;
}

export async function opprettManueltBrevPdf({ behandlingId }: PathParams, payload: IManueltBrevRequestPåBehandling) {
    return apiClient.post<IManueltBrevRequestPåBehandling, string>({
        data: payload,
        url: `/familie-ks-sak/api/brev/forhaandsvis-brev/${behandlingId}`,
    });
}
