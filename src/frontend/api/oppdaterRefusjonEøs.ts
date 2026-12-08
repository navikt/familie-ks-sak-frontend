import type { FamilieRequest } from '@navikt/familie-http/dist/HttpProvider';
import type { BehandlingId } from '@typer/behandling';
import type { IRestRefusjonEøs } from '@typer/refusjon-eøs';

import { RessursResolver } from '../utils/ressursResolver';

export interface OppdaterRefusjonEøsPayload {
    fom: string;
    tom: string;
    refusjonsbeløp: number;
    land: string;
    refusjonAvklart: boolean;
}

export async function oppdaterRefusjonEøs(
    request: FamilieRequest,
    behandlingId: BehandlingId,
    refusjonEøsId: number,
    payload: OppdaterRefusjonEøsPayload
) {
    const ressurs = await request<OppdaterRefusjonEøsPayload, IRestRefusjonEøs[]>({
        method: 'PUT',
        url: `/familie-ks-sak/api/refusjon-eøs/behandlinger/${behandlingId}/perioder/${refusjonEøsId}`,
        data: payload,
    });
    return RessursResolver.resolveToPromise(ressurs);
}
