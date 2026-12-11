import type { Utbetalingsperiode } from '@typer/utbetalingsperiode';

import { FagsakDeltagerRolle, type IFagsakDeltager } from '../typer/fagsakdeltager';
import { type IGrunnlagPerson, PersonType } from '../typer/person';

export function obfuskerUtbetalingsperioder(utbetalingsperioder: Utbetalingsperiode[]): Utbetalingsperiode[] {
    return utbetalingsperioder.map(utbetalingsperiode => {
        let indeks = 1;
        return {
            ...utbetalingsperiode,
            utbetalingsperiodeDetaljer: utbetalingsperiode.utbetalingsperiodeDetaljer
                .toSorted(sammenlignFødselsdato)
                .map(detalj => ({
                    ...detalj,
                    person: {
                        ...detalj.person,
                        navn: detalj.person.type === PersonType.BARN ? `[${indeks++}] Barn Barnesen` : 'Søker Søkersen',
                    },
                })),
        };
    });
}

function obfuskertNavnForRolle(rolle: FagsakDeltagerRolle): string {
    switch (rolle) {
        case FagsakDeltagerRolle.Barn:
            return 'Barn';
        case FagsakDeltagerRolle.Forelder:
            return 'Forelder';
        default:
            return 'Ukjent rolle';
    }
}

export function obfuskerFagsakDeltager(fagsakDeltager: IFagsakDeltager): IFagsakDeltager {
    return { ...fagsakDeltager, navn: obfuskertNavnForRolle(fagsakDeltager.rolle) };
}

export const sammenlignFødselsdato = <T extends { fødselsdato?: string; person?: IGrunnlagPerson }>(a: T, b: T) => {
    if (a.person && b.person) return b.person.fødselsdato.localeCompare(a.person.fødselsdato);
    if (a.fødselsdato && b.fødselsdato) return b.fødselsdato.localeCompare(a.fødselsdato);
    return 0;
};
