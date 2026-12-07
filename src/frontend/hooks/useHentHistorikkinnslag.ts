import { type HistorikkinnslagDto, hentHistorikkinnslag } from '@api/hentHistorikkinnslag';
import { queryKeys } from '@hooks/keys/queryKeys';
import { useSkalObfuskereData } from '@hooks/useSkalObfuskereData';
import { useHttp } from '@navikt/familie-http';
import { type DefaultError, type UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { BehandlerRolle, BehandlingId } from '@typer/behandling';
import { LoggType } from '@typer/logg';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';

export interface Historikkinnslag {
    id: string;
    dato: string;
    tittel: string;
    utførtAv: string;
    rolle: keyof typeof BehandlerRolle;
    beskrivelse?: string;
}

type Options = Omit<
    UseQueryOptions<HistorikkinnslagDto[], DefaultError, Historikkinnslag[]>,
    'queryKey' | 'queryFn' | 'select'
>;

export function useHentHistorikkinnslag(behandlingId: BehandlingId, options?: Options) {
    const { request } = useHttp();
    const skalObfuskereData = useSkalObfuskereData();
    return useQuery({
        queryKey: queryKeys.historikkinnslag(behandlingId),
        queryFn: () => hentHistorikkinnslag(request, behandlingId),
        select: historikkinnslag => {
            let historikkinnslagKopi = [...historikkinnslag];
            if (skalObfuskereData) {
                historikkinnslagKopi = obfuskerHistorikkinnslag(historikkinnslag);
            }
            return historikkinnslagKopi.map(
                (dto: HistorikkinnslagDto): Historikkinnslag => ({
                    id: dto.id.toString(),
                    dato: isoStringTilFormatertString({
                        isoString: dto.opprettetTidspunkt,
                        tilFormat: Datoformat.DATO_TID,
                    }),
                    utførtAv: dto.opprettetAv,
                    rolle: dto.rolle,
                    tittel: dto.tittel,
                    beskrivelse: dto.tekst,
                })
            );
        },
        ...options,
    });
}

function obfuskerHistorikkinnslag(logg: HistorikkinnslagDto[]) {
    return logg.map(logg => {
        if (logg.type === LoggType.BREVMOTTAKER_LAGT_TIL_ELLER_FJERNET) {
            return { ...logg, tekst: '' };
        }
        return logg;
    });
}
