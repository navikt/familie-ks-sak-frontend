import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

interface PathParams {
    behandlingId: BehandlingId;
    urlSegment: 'forhaandsvis-og-lagre-vedtaksbrev' | 'forhaandsvis-vedtaksbrev';
}

export async function hentEllerOpprettVedtaksbrevPdf(httpMethod: 'GET' | 'POST', pathParams: PathParams) {
    const { behandlingId, urlSegment } = pathParams;
    return apiClient.request<void, string>({
        method: httpMethod,
        url: `/familie-ks-sak/api/brev/${urlSegment}/${behandlingId}`,
    });
}
