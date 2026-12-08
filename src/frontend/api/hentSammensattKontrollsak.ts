import { apiClient } from '@api/client/apiClient';
import type { BehandlingId } from '@typer/behandling';
import type { SammensattKontrollsakDto } from '@typer/sammensatt-kontrollsak';

export async function hentSammensattKontrollsak(behandlingId: BehandlingId): Promise<SammensattKontrollsakDto | null> {
    return apiClient.get<void, SammensattKontrollsakDto | null>({
        url: `/familie-ks-sak/api/sammensatt-kontrollsak/${behandlingId}`,
    });
}
