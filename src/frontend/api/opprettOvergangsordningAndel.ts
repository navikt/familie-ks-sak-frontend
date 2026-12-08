import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function opprettOvergangsordningAndel(behandlingId: BehandlingId): Promise<IBehandling> {
    return apiClient.post<Record<string, never>, IBehandling>({
        data: {},
        url: `/familie-ks-sak/api/overgangsordningandel/${behandlingId}`,
    });
}
