import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { Utbetalingsperiode } from '@typer/utbetalingsperiode';

export async function hentUtbetalingsperioder(behandlingId: BehandlingId): Promise<Utbetalingsperiode[]> {
    return apiClient.get<void, Utbetalingsperiode[]>({
        url: `/familie-ks-sak/api/behandlinger/${behandlingId}/utbetalingsperioder`,
    });
}
