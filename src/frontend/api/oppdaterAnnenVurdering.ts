import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IRestAnnenVurdering } from '@typer/vilkår';

export async function oppdaterAnnenVurdering(behandlingId: BehandlingId, payload: IRestAnnenVurdering) {
    return apiClient.put<IRestAnnenVurdering, IBehandling>({
        url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}/annenvurdering`,
        data: payload,
    });
}
