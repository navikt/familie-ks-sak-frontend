import type { IBehandling } from '../typer/behandling';
import { FagsakDeltagerRolle, type IFagsakDeltager } from '../typer/fagsakdeltager';
import { type IGrunnlagPerson, PersonType } from '../typer/person';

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
    behandling.utbetalingsperioder.forEach(ubp => {
        indeks = 1;
        ubp.utbetalingsperiodeDetaljer?.sort(sammenlignFødselsdato).forEach(ubpd => {
            if (ubpd.person.type === PersonType.BARN) {
                ubpd.person.navn = '[' + indeks++ + '] Barn Barnesen';
            } else {
                ubpd.person.navn = 'Søker Søkersen';
            }
        });
    });
};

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
