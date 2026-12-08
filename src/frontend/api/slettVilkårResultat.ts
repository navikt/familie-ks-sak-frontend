import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

interface PathParams {
    behandlingId: BehandlingId;
    vilkårResultatId: number;
}

interface Payload {
    personIdent: string;
}

export function slettVilkårResultat(pathParams: PathParams, payload: Payload) {
    const { behandlingId, vilkårResultatId } = pathParams;
    return apiClient.delete<string, IBehandling>({
        url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}/${vilkårResultatId}`,
        data: payload.personIdent,
    });
}
