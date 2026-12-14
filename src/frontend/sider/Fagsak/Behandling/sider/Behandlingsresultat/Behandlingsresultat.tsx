import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { useFagsakId } from '@hooks/useFagsakId';
import { useHentEndretUtbetalingAndeler } from '@hooks/useHentEndretUtbetalingAndeler';
import { useHentPersonerMedUgyldigEtterbetalingsperiode } from '@hooks/useHentPersonerMedUgyldigEtterbetalingsperiode';
import { useHentUtbetalingsperioder } from '@hooks/useHentUtbetalingsperioder';
import { useOppdaterBehandlingsresultat } from '@hooks/useOppdaterBehandlingsresultat';
import { useOpprettEndretUtbetalingAndel } from '@hooks/useOpprettEndretUtbetalingAndel';
import { useOpprettOvergangsordningAndel } from '@hooks/useOpprettOvergangsordningAndel';
import { useTidslinjeContext } from '@komponenter/Tidslinje/TidslinjeContext';
import { PencilIcon, PlusCircleIcon } from '@navikt/aksel-icons';
import { Box, Button, ErrorMessage, ErrorSummary, HStack, Label, LocalAlert } from '@navikt/ds-react';
import Skjemasteg from '@sider/Fagsak/Behandling/sider/Skjemasteg';
import { useQueryClient } from '@tanstack/react-query';
import { BehandlingResultat, BehandlingSteg, BehandlingÅrsak } from '@typer/behandling';
import type { IRestKompetanse, IRestUtenlandskPeriodeBeløp, IRestValutakurs } from '@typer/eøsPerioder';
import { formaterIdent, slåSammenListeTilStreng } from '@utils/formatter';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import KompetanseSkjema from './Eøs/Kompetanse/KompetanseSkjema';
import { kompetanseFeilmeldingId } from './Eøs/Kompetanse/useKompetansePeriodeSkjema';
import UtbetaltAnnetLand from './Eøs/UtbetaltAnnetLand/UtbetaltAnnetLand';
import { utenlandskPeriodeBeløpFeilmeldingId } from './Eøs/UtbetaltAnnetLand/useUtenlandskPeriodeBeløpSkjema';
import { useEøs } from './Eøs/useEøs';
import { valutakursFeilmeldingId } from './Eøs/Valutakurs/useValutakursSkjema';
import Valutakurser from './Eøs/Valutakurs/Valutakurser';
import EndretUtbetalingAndelTabell from './endretUtbetaling/EndretUtbetalingAndelTabell';
import { FulltidBarnehageplassAugust2024Alert } from './FulltidBarnehageplassAugust2024Alert';
import { Oppsummeringsboks } from './Oppsummeringsboks';
import OvergangsordningAndelTabell from './OvergangsordningAndel/OvergangsordningAndelTabell';
import TilkjentYtelseTidslinje from './TilkjentYtelseTidslinje';

const Behandlingsresultat = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const fagsakId = useFagsakId();
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    const [visFeilmeldinger, settVisFeilmeldinger] = useState(false);

    const { data: endretUtbetalingAndeler, error: endretUtbetalingAndelerError } = useHentEndretUtbetalingAndeler(
        behandling.behandlingId
    );

    const { data: personerMedUgyldigEtterbetalingsperiode = [] } = useHentPersonerMedUgyldigEtterbetalingsperiode(
        behandling.behandlingId
    );

    const { data: utbetalingsperioder, error: utbetalingsperioderError } = useHentUtbetalingsperioder(
        behandling.behandlingId
    );

    const {
        mutate: opprettEndretUtbetalingAndel,
        isPending: opprettEndretUtbetalingAndelIsPending,
        error: opprettEndretUtbetalingAndelError,
    } = useOpprettEndretUtbetalingAndel({
        onSuccess: oppdatertBehandling => {
            settVisFeilmeldinger(false);
            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
            queryClient.invalidateQueries({
                queryKey: queryKeys.endretUtbetalingAndeler(oppdatertBehandling.behandlingId),
            });
        },
        onError: () => settVisFeilmeldinger(true),
    });

    const {
        mutate: opprettOvergangsordningAndel,
        isPending: opprettOvergangsordningAndelIsPending,
        error: opprettOvergangsordningAndelError,
    } = useOpprettOvergangsordningAndel({
        onSuccess: oppdatertBehandling => {
            settVisFeilmeldinger(false);
            queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling);
        },
        onError: () => settVisFeilmeldinger(true),
    });

    const {
        mutate: oppdaterBehandlingsresultat,
        isPending: oppdaterBehandlingsresultatIsPending,
        error: oppdaterBehandlingsresultatError,
    } = useOppdaterBehandlingsresultat({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            if (behandling.resultat !== BehandlingResultat.AVSLÅTT) {
                navigate(`/fagsak/${fagsakId}/${behandling.behandlingId}/simulering`);
            } else {
                navigate(`/fagsak/${fagsakId}/${behandling.behandlingId}/vedtak`);
            }
        },
    });

    const { aktivEtikett, filterOgSorterAndelPersonerIGrunnlag, filterOgSorterGrunnlagPersonerMedAndeler } =
        useTidslinjeContext();

    const {
        erEøsInformasjonGyldig,
        kompetanser,
        hentKompetanserMedFeil,
        utbetaltAnnetLandBeløp,
        erUtbetaltAnnetLandBeløpGyldige,
        hentUtbetaltAnnetLandBeløpMedFeil,
        valutakurser,
        erValutakurserGyldige,
        hentValutakurserMedFeil,
    } = useEøs();

    const grunnlagPersoner = filterOgSorterGrunnlagPersonerMedAndeler(
        behandling.personer,
        behandling.personerMedAndelerTilkjentYtelse
    );
    const tidslinjePersoner = filterOgSorterAndelPersonerIGrunnlag(
        grunnlagPersoner,
        behandling.personerMedAndelerTilkjentYtelse
    );

    const harKompetanser = behandling.kompetanser?.length > 0;
    const harUtenlandskeBeløper = behandling.utenlandskePeriodebeløp?.length > 0;
    const harValutakurser = behandling.utenlandskePeriodebeløp?.length > 0;

    const harEøs = harKompetanser || harUtenlandskeBeløper || harValutakurser;

    const skalViseNesteKnapp =
        behandling.årsak !== BehandlingÅrsak.LOVENDRING_2024 ||
        behandling.stegTilstand.some(steg => steg.behandlingSteg === BehandlingSteg.SIMULERING);

    return (
        <Skjemasteg
            senderInn={oppdaterBehandlingsresultatIsPending}
            tittel="Behandlingsresultat"
            className="behandlingsresultat"
            forrigeOnClick={() => navigate(`/fagsak/${fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`)}
            nesteOnClick={() => {
                if (erLesevisning) {
                    navigate(`/fagsak/${fagsakId}/${behandling.behandlingId}/simulering`);
                } else if (harEøs && !erEøsInformasjonGyldig()) {
                    settVisFeilmeldinger(true);
                } else {
                    oppdaterBehandlingsresultat({
                        behandlingId: behandling.behandlingId,
                    });
                }
            }}
            maxWidthStyle={'80rem'}
            feilmelding={oppdaterBehandlingsresultatError?.message}
            steg={BehandlingSteg.BEHANDLINGSRESULTAT}
            skalViseNesteKnapp={skalViseNesteKnapp}
        >
            {utbetalingsperioderError && (
                <Box marginBlock={'space-0 space-16'}>
                    <LocalAlert status="error">
                        <LocalAlert.Header>
                            <LocalAlert.Title>Klarte ikke å hente utbetalingsperiodene</LocalAlert.Title>
                        </LocalAlert.Header>
                        <LocalAlert.Content>{utbetalingsperioderError.message}</LocalAlert.Content>
                    </LocalAlert>
                </Box>
            )}
            {utbetalingsperioder && <FulltidBarnehageplassAugust2024Alert utbetalingsperioder={utbetalingsperioder} />}
            {personerMedUgyldigEtterbetalingsperiode.length > 0 && (
                <Box marginBlock={'space-0 space-16'}>
                    <LocalAlert status="warning">
                        <LocalAlert.Header>
                            <LocalAlert.Title>
                                Du har perioder som kan føre til etterbetaling utover 3 måneder for person{' '}
                                {slåSammenListeTilStreng(
                                    personerMedUgyldigEtterbetalingsperiode.map(ident => formaterIdent(ident))
                                )}
                                .
                            </LocalAlert.Title>
                        </LocalAlert.Header>
                    </LocalAlert>
                </Box>
            )}
            <TilkjentYtelseTidslinje grunnlagPersoner={grunnlagPersoner} tidslinjePersoner={tidslinjePersoner} />
            {!erLesevisning && (
                <HStack justify={'end'} marginBlock={'space-0 space-16'}>
                    <Button
                        variant="tertiary"
                        size="small"
                        onClick={() =>
                            opprettEndretUtbetalingAndel({
                                behandlingId: behandling.behandlingId,
                            })
                        }
                        icon={
                            <Box asChild marginInline={'space-0 space-8'}>
                                <PencilIcon />
                            </Box>
                        }
                        disabled={opprettEndretUtbetalingAndelIsPending}
                        loading={opprettEndretUtbetalingAndelIsPending}
                    >
                        <Label>Endre utbetalingsperiode</Label>
                    </Button>
                    {opprettEndretUtbetalingAndelError && (
                        <ErrorMessage>{opprettEndretUtbetalingAndelError.message}</ErrorMessage>
                    )}
                </HStack>
            )}
            {aktivEtikett && utbetalingsperioder && (
                <Oppsummeringsboks
                    utbetalingsperioder={utbetalingsperioder}
                    aktivEtikett={aktivEtikett}
                    kompetanser={kompetanser}
                    utbetaltAnnetLandBeløp={utbetaltAnnetLandBeløp}
                    valutakurser={valutakurser}
                />
            )}
            {endretUtbetalingAndelerError && (
                <Box marginBlock={'space-16'}>
                    <LocalAlert status="error">
                        <LocalAlert.Header>
                            <LocalAlert.Title>Klarte ikke å hente endrede utbetalingsperioder</LocalAlert.Title>
                        </LocalAlert.Header>
                        <LocalAlert.Content>{endretUtbetalingAndelerError.message}</LocalAlert.Content>
                    </LocalAlert>
                </Box>
            )}
            {endretUtbetalingAndeler && endretUtbetalingAndeler.length > 0 && (
                <EndretUtbetalingAndelTabell endretUtbetalingAndeler={endretUtbetalingAndeler} />
            )}
            {(behandling.årsak === BehandlingÅrsak.OVERGANGSORDNING_2024 ||
                behandling.overgangsordningAndeler.length > 0) && (
                <>
                    <OvergangsordningAndelTabell åpenBehandling={behandling} />
                    {behandling.årsak === BehandlingÅrsak.OVERGANGSORDNING_2024 && !erLesevisning && (
                        <HStack justify={'center'} marginBlock={'space-16'}>
                            <Button
                                variant="primary"
                                size="medium"
                                onClick={() =>
                                    opprettOvergangsordningAndel({
                                        behandlingId: behandling.behandlingId,
                                    })
                                }
                                icon={
                                    <Box asChild marginInline={'space-0 space-8'}>
                                        <PlusCircleIcon />
                                    </Box>
                                }
                                disabled={opprettOvergangsordningAndelIsPending}
                                loading={opprettOvergangsordningAndelIsPending}
                            >
                                <Label>Legg til periode</Label>
                            </Button>
                            {opprettOvergangsordningAndelError && (
                                <ErrorMessage>{opprettOvergangsordningAndelError.message}</ErrorMessage>
                            )}
                        </HStack>
                    )}
                </>
            )}
            {harKompetanser && (
                <KompetanseSkjema
                    kompetanser={kompetanser}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {harUtenlandskeBeløper && (
                <UtbetaltAnnetLand
                    utbetaltAnnetLandBeløp={utbetaltAnnetLandBeløp}
                    erUtbetaltAnnetLandBeløpGyldige={erUtbetaltAnnetLandBeløpGyldige}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {harValutakurser && (
                <Valutakurser
                    valutakurser={valutakurser}
                    erValutakurserGyldige={erValutakurserGyldige}
                    visFeilmeldinger={visFeilmeldinger}
                    åpenBehandling={behandling}
                />
            )}
            {visFeilmeldinger && !erEøsInformasjonGyldig() && (
                <Box asChild marginBlock={'space-80 space-0'}>
                    <ErrorSummary heading={'For å gå videre må du rette opp følgende:'}>
                        {[
                            ...hentKompetanserMedFeil().map((kompetanse: IRestKompetanse) => ({
                                feilmelding: `Kompetanse barn: ${kompetanse.barnIdenter}, f.o.m.: ${kompetanse.fom} er ikke fullstendig.`,
                                skjemaelementId: kompetanseFeilmeldingId(kompetanse),
                            })),
                            ...hentUtbetaltAnnetLandBeløpMedFeil().map(
                                (utenlandskPeriodeBeløp: IRestUtenlandskPeriodeBeløp) => ({
                                    feilmelding: `Utenlandsk beløp barn: ${utenlandskPeriodeBeløp.barnIdenter}, f.o.m.: ${utenlandskPeriodeBeløp.fom} er ikke fullstendig.`,
                                    skjemaelementId: utenlandskPeriodeBeløpFeilmeldingId(utenlandskPeriodeBeløp),
                                })
                            ),
                            ...hentValutakurserMedFeil().map((valutakurs: IRestValutakurs) => ({
                                feilmelding: `Valutakurs barn: ${valutakurs.barnIdenter}, f.o.m.: ${valutakurs.fom} er ikke fullstendig.`,
                                skjemaelementId: valutakursFeilmeldingId(valutakurs),
                            })),
                        ].map(item => (
                            <ErrorSummary.Item key={item.skjemaelementId} href={`#${item.skjemaelementId}`}>
                                {item.feilmelding}
                            </ErrorSummary.Item>
                        ))}
                    </ErrorSummary>
                </Box>
            )}
        </Skjemasteg>
    );
};

export default Behandlingsresultat;
