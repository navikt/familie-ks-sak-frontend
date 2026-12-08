import { apiClient } from '@api/client/apiClient';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { UtenlandskPeriodeBeløpIntervall } from '@typer/eøsPerioder';

export interface OppdaterUtenlandskPeriodeBeløpPayload {
    id: number;
    fom: string;
    tom?: string;
    barnIdenter: string[];
    beløp: string;
    valutakode?: string;
    intervall?: UtenlandskPeriodeBeløpIntervall;
}

export async function oppdaterUtenlandskPeriodeBeløp(
    payload: OppdaterUtenlandskPeriodeBeløpPayload,
    behandlingId: BehandlingId
) {
    return apiClient.put<OppdaterUtenlandskPeriodeBeløpPayload, IBehandling>({
        data: payload,
        url: `/familie-ks-sak/api/differanseberegning/utenlandskperidebeløp/${behandlingId}`,
    });
}

export async function slettUtenlandskPeriodeBeløp(behandlingId: BehandlingId, utenlandskPeriodeBeløpId: number) {
    return apiClient.delete<void, IBehandling>({
        url: `/familie-ks-sak/api/differanseberegning/utenlandskperidebeløp/${behandlingId}/${utenlandskPeriodeBeløpId}`,
    });
}
