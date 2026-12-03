import type { NoBrand } from '@typer/brand';
import { FagsakId } from '@typer/fagsak';
import { FagsakDeltagerRolle, type IFagsakDeltager } from '@typer/fagsakdeltager';

import { FAGSAK_ID } from './fagsakTestdata';

export function lagFagsakDeltager(fagsakDeltager: Partial<NoBrand<IFagsakDeltager>> = {}): IFagsakDeltager {
    const { fagsakId, ...resten } = { fagsakId: FAGSAK_ID, ...fagsakDeltager };
    return {
        navn: 'Søker Søkersen',
        ident: '12345678910',
        rolle: FagsakDeltagerRolle.Forelder,
        harTilgang: true,
        erEgenAnsatt: false,
        ...resten,
        fagsakId: fagsakId === undefined ? undefined : FagsakId.fra(fagsakId),
    };
}
