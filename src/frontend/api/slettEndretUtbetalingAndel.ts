import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';

export async function slettEndretUtbetalingAndel(
    behandlingId: BehandlingId,
    endretUtbetalingAndelId: number
): Promise<IBehandling> {
    return apiClient.delete<undefined, IBehandling>({
        url: `/familie-ks-sak/api/endretutbetalingandel/${behandlingId}/${endretUtbetalingAndelId}`,
    });
}
