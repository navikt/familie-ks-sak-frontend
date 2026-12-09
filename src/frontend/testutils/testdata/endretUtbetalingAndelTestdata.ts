import { IEndretUtbetalingAndelÅrsak, type IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';

export function lagEndretUtbetalingAndel(
    endretUtbetalingAndel?: Partial<IRestEndretUtbetalingAndel>
): IRestEndretUtbetalingAndel {
    return {
        id: 1,
        personIdenter: ['12345678910'],
        prosent: 0,
        fom: '2024-01',
        tom: '2024-06',
        begrunnelse: 'Begrunnelse for endret utbetaling',
        søknadstidspunkt: '2024-02-15',
        årsak: IEndretUtbetalingAndelÅrsak.ALLEREDE_UTBETALT,
        erTilknyttetAndeler: true,
        erEksplisittAvslagPåSøknad: false,
        vedtaksbegrunnelser: [],
        ...endretUtbetalingAndel,
    };
}

export * as EndretUtbetalingAndelTestdata from './endretUtbetalingAndelTestdata';
