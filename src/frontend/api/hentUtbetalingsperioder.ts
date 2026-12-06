import { apiClient } from '@api/client/apiClient';
import type { Utbetalingsperiode } from '@typer/utbetalingsperiode';

export async function hentUtbetalingsperioder(behandlingId: number): Promise<Utbetalingsperiode[]> {
    return apiClient.get<void, Utbetalingsperiode[]>({
        url: `/familie-ks-sak/api/behandlinger/${behandlingId}/utbetalingsperioder`,
    });
}
