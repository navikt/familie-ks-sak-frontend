import type { HistorikkinnslagDto } from '@api/hentHistorikkinnslag';
import type { Historikkinnslag } from '@hooks/useHentHistorikkinnslag';
import { LoggType } from '@typer/logg';
import { BEHANDLING_ID } from './behandlingTestdata';

export function lagHistorikkInnslag(historikkinnslag?: Partial<Historikkinnslag>): Historikkinnslag {
    return {
        id: '1',
        dato: '01.01.26 12:00',
        tittel: 'En tittel',
        utførtAv: 'Sak Saksbehandler',
        rolle: 'SAKSBEHANDLER',
        beskrivelse: 'En beskrivende beskrivelse.',
        ...historikkinnslag,
    };
}

export function lagHistorikkinnslagDto(historikkinnslag?: Partial<HistorikkinnslagDto>): HistorikkinnslagDto {
    return {
        id: 1,
        opprettetAv: 'Sak Saksbehandler',
        opprettetTidspunkt: '2026-01-01T12:00:00',
        behandlingId: BEHANDLING_ID,
        type: LoggType.BREVMOTTAKER_LAGT_TIL_ELLER_FJERNET,
        tittel: 'Brevmottaker lagt til',
        rolle: 'SAKSBEHANDLER',
        tekst: 'Brevmottaker Brevmottakersen',
        ...historikkinnslag,
    };
}

export * as HistorikkinnslagTestdata from './historikkinnslagTestdata';
