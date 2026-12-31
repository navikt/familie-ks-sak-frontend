import { oppdaterVilkårResultat } from '@api/oppdaterVilkårResultat';
import { queryKeys } from '@hooks/keys/queryKeys';
import type { QueryClient } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import { lagQueryClient } from '@testutils/queryClient';
import { renderIVilkårsvurdering } from '@testutils/renderIVilkårsvurdering';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagManglendeMerkinger } from '@testutils/testdata/manglendeMerkingerTestdata';
import { lagPersonResultat } from '@testutils/testdata/personResultatTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { lagVilkårResultat, lagVilkårResultatUi } from '@testutils/testdata/vilkårResultatTestdata';
import { BehandlingSteg } from '@typer/behandling';
import { PersonType } from '@typer/person';
import {
    Regelverk,
    Resultat,
    UtdypendeVilkårsvurderingEøsSøkerBosattIRiket,
    VilkårType,
    vilkårConfig,
} from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { BosattIRiket } from './BosattIRiket';

vi.mock('@api/oppdaterVilkårResultat');

afterEach(() => {
    vi.clearAllMocks();
});

const søker = lagGrunnlagPerson({ personIdent: '12345678910', fødselsdato: '1990-01-01', type: PersonType.SØKER });

const lagretVilkårResultat = lagVilkårResultat({
    id: 42,
    vilkårType: VilkårType.BOSATT_I_RIKET,
    resultat: Resultat.IKKE_VURDERT,
    begrunnelse: '',
});

const behandling = lagBehandling({
    steg: BehandlingSteg.VILKÅRSVURDERING,
    personer: [søker],
    personResultater: [lagPersonResultat({ personIdent: søker.personIdent, vilkårResultater: [lagretVilkårResultat] })],
});

function renderBosattIRiket(vilkårResultat = lagretVilkårResultat, queryClient?: QueryClient) {
    return renderIVilkårsvurdering(
        <BosattIRiket
            lagretVilkårResultat={lagVilkårResultatUi(vilkårResultat)}
            vilkårFraConfig={vilkårConfig.BOSATT_I_RIKET}
            person={søker}
            settFokusPåLeggTilPeriodeKnapp={vi.fn()}
        />,
        { behandling, queryClient }
    );
}

describe('BosattIRiket', () => {
    test('bytte til EØS-forordningen fjerner nasjonal utdypende vilkårsvurdering og krever ett EØS-valg', async () => {
        // Arrange
        const { screen, user } = renderBosattIRiket();
        await user.selectOptions(screen.getByLabelText('Vurderes etter'), Regelverk.NASJONALE_REGLER);
        await user.click(screen.getByRole('radio', { name: 'Ja' }));
        await user.click(screen.getByRole('combobox', { name: 'Utdypende vilkårsvurdering' }));
        await user.click(await screen.findByRole('option', { name: 'Bosatt på Svalbard' }));
        await user.click(screen.getByRole('button', { name: 'Ferdig' }));
        expect(await screen.findByText('F.o.m. må settes før du kan gå videre')).toBeInTheDocument();

        expect(screen.getByRole('option', { name: 'Bosatt på Svalbard', selected: true })).toBeInTheDocument();

        // Act
        await user.selectOptions(screen.getByLabelText('Vurderes etter'), Regelverk.EØS_FORORDNINGEN);

        // Assert
        expect(await screen.findByText('Du må velge ett alternativ')).toBeInTheDocument();
        expect(screen.queryByText('Bosatt på Svalbard')).not.toBeInTheDocument();
        expect(oppdaterVilkårResultat).not.toHaveBeenCalled();
    });

    test('bytte fra Ja til Nei etter EØS-forordningen fjerner valgt utdypende vilkårsvurdering', async () => {
        // Arrange
        const { screen, user } = renderBosattIRiket();
        vi.mocked(oppdaterVilkårResultat).mockResolvedValue(behandling);
        await user.selectOptions(screen.getByLabelText('Vurderes etter'), Regelverk.EØS_FORORDNINGEN);
        await user.click(screen.getByRole('radio', { name: 'Ja' }));
        await user.click(screen.getByRole('combobox', { name: 'Utdypende vilkårsvurdering' }));
        await user.click(await screen.findByRole('option', { name: 'Omfattet av norsk lovgivning' }));
        await user.type(screen.getByLabelText('F.o.m'), '01.06.2024');
        await user.type(screen.getByLabelText('Begrunnelse'), 'Søker bor ikke i Norge');

        // Act
        await user.click(screen.getByRole('radio', { name: 'Nei' }));
        await user.click(screen.getByRole('button', { name: 'Ferdig' }));

        // Assert
        await waitFor(() => expect(oppdaterVilkårResultat).toHaveBeenCalledTimes(1));
        expect(oppdaterVilkårResultat).toHaveBeenCalledWith(
            behandling.behandlingId,
            expect.objectContaining({
                endretVilkårResultat: expect.objectContaining({
                    resultat: Resultat.IKKE_OPPFYLT,
                    utdypendeVilkårsvurderinger: [],
                }),
            })
        );
    });

    test('fjerner lagret utdypende vilkårsvurdering som ikke er mulig når vilkåret ikke er oppfylt etter EØS-forordningen', async () => {
        // Arrange
        const { screen, user } = renderBosattIRiket({
            ...lagretVilkårResultat,
            resultat: Resultat.IKKE_OPPFYLT,
            vurderesEtter: Regelverk.EØS_FORORDNINGEN,
            periodeFom: '2024-06-01',
            begrunnelse: 'Søker bor ikke i Norge',
            utdypendeVilkårsvurderinger: [UtdypendeVilkårsvurderingEøsSøkerBosattIRiket.OMFATTET_AV_NORSK_LOVGIVNING],
        });
        vi.mocked(oppdaterVilkårResultat).mockResolvedValue(behandling);

        // Act
        await user.click(screen.getByRole('button', { name: 'Ferdig' }));

        // Assert
        await waitFor(() => expect(oppdaterVilkårResultat).toHaveBeenCalledTimes(1));
        expect(oppdaterVilkårResultat).toHaveBeenCalledWith(
            behandling.behandlingId,
            expect.objectContaining({
                endretVilkårResultat: expect.objectContaining({ utdypendeVilkårsvurderinger: [] }),
            })
        );
    });

    test('invaliderer manglende merkinger når vilkåret er lagret', async () => {
        // Arrange
        const queryClient = lagQueryClient();
        queryClient.setQueryData(queryKeys.manglendeMerkinger(behandling.behandlingId), lagManglendeMerkinger());
        const { screen, user } = renderBosattIRiket(
            {
                ...lagretVilkårResultat,
                resultat: Resultat.OPPFYLT,
                vurderesEtter: Regelverk.NASJONALE_REGLER,
                periodeFom: '2024-06-01',
                begrunnelse: 'Søker bor på Svalbard',
            },
            queryClient
        );
        vi.mocked(oppdaterVilkårResultat).mockResolvedValue(behandling);

        // Act
        await user.click(screen.getByRole('button', { name: 'Ferdig' }));

        // Assert
        await waitFor(() =>
            expect(
                queryClient.getQueryState(queryKeys.manglendeMerkinger(behandling.behandlingId))?.isInvalidated
            ).toBe(true)
        );
    });

    test('viser feilmelding fra server i skjemaet når lagring feiler', async () => {
        // Arrange
        const { screen, user } = renderBosattIRiket();
        vi.mocked(oppdaterVilkårResultat).mockRejectedValue(new Error('Noe gikk galt på serveren'));

        // Act
        await user.selectOptions(screen.getByLabelText('Vurderes etter'), Regelverk.NASJONALE_REGLER);
        await user.click(screen.getByRole('radio', { name: 'Ja' }));
        await user.type(screen.getByLabelText('F.o.m'), '01.06.2024');
        await user.click(screen.getByRole('button', { name: 'Ferdig' }));

        // Assert
        expect(await screen.findByText('Noe gikk galt på serveren')).toBeInTheDocument();
    });
});
