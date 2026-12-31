import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { ManglendeMerkinger } from '@typer/ManglendeSvalbardmerking';

export async function hentManglendeMerkinger(behandlingId: BehandlingId): Promise<ManglendeMerkinger> {
    return apiClient.get<void, ManglendeMerkinger>({
        url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}/manglende-merkinger`,
    });
}
