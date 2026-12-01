import { apiClient } from '@api/client/apiClient';
import type { IVedtakForBehandling } from '@typer/vedtak';

export async function hentVedtak(behandlingId: number): Promise<IVedtakForBehandling | null> {
    return apiClient.get<void, IVedtakForBehandling | null>({
        url: `/familie-ks-sak/api/vedtak/behandling/${behandlingId}`,
    });
}
