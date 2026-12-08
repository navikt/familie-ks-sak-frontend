import { BehandlingId } from '@typer/behandling';

export function hentBehandlingIdFraParams(params: { behandlingId: string }): BehandlingId {
    return BehandlingId.fra(Number(params.behandlingId));
}
