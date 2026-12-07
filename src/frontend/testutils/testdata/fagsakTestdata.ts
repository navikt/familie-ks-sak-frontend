import { FagsakId, FagsakStatus, type IMinimalFagsak } from '@typer/fagsak';

export const FAGSAK_ID = FagsakId.fra(1);
export const ANNEN_FAGSAK_ID = FagsakId.fra(FAGSAK_ID + 1);

export function lagFagsak(fagsak: Partial<IMinimalFagsak> = {}): IMinimalFagsak {
    return {
        id: FAGSAK_ID,
        opprettetTidspunkt: 'string',
        saksnummer: '1234',
        status: FagsakStatus.OPPRETTET,
        søkerFødselsnummer: '12345678903',
        underBehandling: false,
        løpendeKategori: undefined,
        behandlinger: [],
        gjeldendeUtbetalingsperioder: [],
        finnesStrengtFortroligPersonIFagsak: false,
        ...fagsak,
    };
}

export * as FagsakTestdata from './fagsakTestdata';
