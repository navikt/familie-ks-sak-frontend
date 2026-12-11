import { apiClient } from '@api/client/apiClient';
import type { IMinimalFagsak } from '@typer/fagsak';

export interface OpprettFagsakPayload {
    personIdent: string;
}

export async function opprettFagsak(payload: OpprettFagsakPayload): Promise<IMinimalFagsak> {
    return apiClient.post<OpprettFagsakPayload, IMinimalFagsak>({
        url: '/familie-ks-sak/api/fagsaker',
        data: payload,
    });
}
