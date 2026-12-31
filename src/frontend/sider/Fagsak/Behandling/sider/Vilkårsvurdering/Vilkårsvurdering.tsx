import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { useFagsak } from '@hooks/useFagsak';
import { useHentManglendeMerkinger } from '@hooks/useHentManglendeMerkinger';
import { useOppdaterVilkårsvurdering } from '@hooks/useOppdaterVilkårsvurdering';
import { InformationSquareIcon } from '@navikt/aksel-icons';
import { BodyShort, ErrorMessage, ErrorSummary, InfoCard, List, LocalAlert } from '@navikt/ds-react';
import Skjemasteg, { MAX_SKJEMASTEG_BREDDE } from '@sider/Fagsak/Behandling/sider/Skjemasteg';
import { useQueryClient } from '@tanstack/react-query';
import { BehandlingSteg, BehandlingÅrsak } from '@typer/behandling';
import { defaultFunksjonellFeil } from '@typer/feilmeldinger';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';
import { erProd } from '@utils/miljø';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useEkspanderbareVilkårsvurderingPaneler } from './EkspanderbareVilkårsvurderingPanelerContext';
import { FyllUtVilkårsvurderingITestmiljøKnapp } from './FyllUtVilkårsvurderingITestmiljøKnapp';
import { OppdaterRegisteropplysninger } from './OppdaterRegisteropplysninger';
import { ManglendeSvalbardmerkingVarsel } from './Varsel/ManglendeSvalbardmerkingVarsel';
import { useVilkårsvurderingContext } from './VilkårsvurderingContext';
import VilkårsvurderingSkjema from './VilkårsvurderingSkjema';

export function Vilkårsvurdering() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const fagsak = useFagsak();
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    const { vilkårsvurdering, feiloppsummeringFeil } = useVilkårsvurderingContext();
    const { ekspanderPanel } = useEkspanderbareVilkårsvurderingPaneler();

    const { data: manglendeMerkinger, error: manglendeMerkingerError } = useHentManglendeMerkinger(
        behandling.behandlingId
    );

    const {
        mutate: oppdaterVilkårsvurdering,
        isPending: oppdaterVilkårsvurderingIsPending,
        error: oppdaterVilkårsvurderingError,
    } = useOppdaterVilkårsvurdering({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/tilkjent-ytelse`);
        },
    });

    const [visFeilmeldinger, settVisFeilmeldinger] = useState(false);

    const uregistrerteBarn =
        behandling.søknadsgrunnlag?.barnaMedOpplysninger.filter(barn => !barn.erFolkeregistrert) ?? [];

    if (vilkårsvurdering.length === 0) {
        return <div>Finner ingen vilkår på behandlingen.</div>;
    }

    const erFeilISkjema = feiloppsummeringFeil.length > 0;

    return (
        <Skjemasteg
            skalViseForrigeKnapp={behandling.årsak === BehandlingÅrsak.SØKNAD}
            tittel={'Vilkårsvurdering'}
            forrigeOnClick={() => {
                navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/registrer-soknad`);
            }}
            nesteOnClick={() => {
                if (erLesevisning) {
                    navigate(`/fagsak/${fagsak.id}/${behandling.behandlingId}/tilkjent-ytelse`);
                } else if (!erFeilISkjema) {
                    oppdaterVilkårsvurdering({ behandlingId: behandling.behandlingId });
                } else {
                    settVisFeilmeldinger(true);
                }
            }}
            maxWidthStyle={MAX_SKJEMASTEG_BREDDE}
            senderInn={oppdaterVilkårsvurderingIsPending}
            steg={BehandlingSteg.VILKÅRSVURDERING}
        >
            <OppdaterRegisteropplysninger />
            {!erProd() && <FyllUtVilkårsvurderingITestmiljøKnapp />}
            <VilkårsvurderingSkjema />
            {uregistrerteBarn.length > 0 && (
                <InfoCard data-color="info">
                    <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                        <InfoCard.Title>
                            Du har registrert følgende barn som ikke er registrert i Folkeregisteret:
                        </InfoCard.Title>
                    </InfoCard.Header>
                    <InfoCard.Content>
                        <List as={'ol'}>
                            {uregistrerteBarn.map(uregistrertBarn => (
                                <List.Item key={`${uregistrertBarn.navn}_${uregistrertBarn.fødselsdato}`}>
                                    <BodyShort>
                                        {`${uregistrertBarn.navn} - ${isoStringTilFormatertString({
                                            isoString: uregistrertBarn.fødselsdato,
                                            tilFormat: Datoformat.DATO,
                                        })}`}
                                    </BodyShort>
                                </List.Item>
                            ))}
                        </List>

                        <BodyShort>Dette vil føre til avslag for barna i listen.</BodyShort>
                    </InfoCard.Content>
                </InfoCard>
            )}
            {manglendeMerkingerError && (
                <LocalAlert status="warning">
                    <LocalAlert.Header>
                        <LocalAlert.Title>
                            Klarte ikke å sjekke om «Bosatt på Svalbard» mangler i vilkårene
                        </LocalAlert.Title>
                    </LocalAlert.Header>
                    <LocalAlert.Content>{manglendeMerkingerError.message}</LocalAlert.Content>
                </LocalAlert>
            )}
            <ManglendeSvalbardmerkingVarsel
                manglendeSvalbardmerking={manglendeMerkinger?.manglendeSvalbardmerking ?? []}
            />
            {erFeilISkjema && visFeilmeldinger && (
                <ErrorSummary heading={'For å gå videre må du rette opp følgende:'}>
                    {feiloppsummeringFeil.map(item => (
                        <ErrorSummary.Item
                            href={`#${item.skjemaelementId}`}
                            key={item.skjemaelementId}
                            onClick={() => ekspanderPanel(item.personIdent)}
                        >
                            {item.feilmelding}
                        </ErrorSummary.Item>
                    ))}
                </ErrorSummary>
            )}
            {oppdaterVilkårsvurderingError && (
                <ErrorMessage>{oppdaterVilkårsvurderingError.message ?? defaultFunksjonellFeil}</ErrorMessage>
            )}
        </Skjemasteg>
    );
}
