import type { IBehandling } from '../typer/behandling';
import { FagsakDeltagerRolle, type IFagsakDeltager } from '../typer/fagsakdeltager';
import { type IGrunnlagPerson, PersonType } from '../typer/person';
import type { Utbetalingsperiode } from '../typer/utbetalingsperiode';

export const obfuskerBehandling = (behandling: IBehandling) => {
    let indeks = 1;
    behandling.søknadsgrunnlag?.barnaMedOpplysninger?.sort(sammenlignFødselsdato).forEach(barn => {
        barn.navn = '[' + indeks++ + '] Barn Barnesen';
    });
    indeks = 1;
    behandling.personer?.sort(sammenlignFødselsdato).forEach(person => {
        if (person.type === PersonType.BARN) {
            person.navn = '[' + indeks++ + '] Barn Barnesen';
        } else {
            person.navn = 'Søker Søkersen';
        }
        person.registerhistorikk?.bostedsadresse.forEach(adresse => {
            adresse.verdi = 'Adresseveien 1';
        });
    });
};

export function obfuskerUtbetalingsperioder(utbetalingsperioder: Utbetalingsperiode[]): Utbetalingsperiode[] {
    return utbetalingsperioder.map(utbetalingsperiode => {
        let indeks = 1;
        return {
            ...utbetalingsperiode,
            utbetalingsperiodeDetaljer: utbetalingsperiode.utbetalingsperiodeDetaljer
                ?.toSorted(sammenlignFødselsdato)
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
