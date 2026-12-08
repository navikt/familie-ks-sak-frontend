import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';

export async function fyllUtVilkårsvurderingITestmiljø(behandlingId: BehandlingId) {
    return apiClient.put<undefined, string>({
        url: `/familie-ks-sak/api/forvaltning/${behandlingId}/fyll-ut-vilkarsvurdering`,
    });
}
