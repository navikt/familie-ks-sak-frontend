import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { IEndreVilkårResultat } from '@typer/vilkår';

export async function oppdaterVilkårResultat(behandlingId: BehandlingId, payload: IEndreVilkårResultat) {
    return apiClient.put<IEndreVilkårResultat, IBehandling>({
        url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}`,
        data: payload,
    });
}
