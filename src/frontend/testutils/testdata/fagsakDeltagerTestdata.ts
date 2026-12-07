import { FagsakDeltagerRolle, type IFagsakDeltager } from '@typer/fagsakdeltager';

import { FAGSAK_ID } from './fagsakTestdata';

export function lagFagsakDeltager(fagsakDeltager: Partial<IFagsakDeltager> = {}): IFagsakDeltager {
    return {
        fagsakId: FAGSAK_ID,
        navn: 'Søker Søkersen',
        ident: '12345678910',
        rolle: FagsakDeltagerRolle.Forelder,
        harTilgang: true,
        erEgenAnsatt: false,
        ...fagsakDeltager,
    };
}
