import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useSlettVilkårResultat } from '@hooks/useSlettVilkårResultat';
import { TrashIcon } from '@navikt/aksel-icons';
import { Button } from '@navikt/ds-react';
import { useEkspanderbareVilkårResultatRader } from '@sider/Fagsak/Behandling/sider/Vilkårsvurdering/EkspanderbareVilkårResultatRaderContext';
import { useQueryClient } from '@tanstack/react-query';
import type { IVilkårResultat } from '@typer/vilkår';

interface Props {
    personIdent: string;
    vilkårResultat: IVilkårResultat;
}

export function SlettVilkårResultat({ personIdent, vilkårResultat }: Props) {
    const queryClient = useQueryClient();
    const behandling = useBehandling();

    const { ekspanderRad, kollapsRad } = useEkspanderbareVilkårResultatRader();

    const { mutate: slettVilkårResultat, isPending: slettVilkårResultatIsPending } = useSlettVilkårResultat({
        onSuccess: nyBehandling => {
            kollapsRad(vilkårResultat.id);

            const iderFraNyBehandling = nyBehandling.personResultater
                .flatMap(it => it.vilkårResultater)
                .map(it => it.id);

            const iderFraGammelBehandling = behandling.personResultater
                .flatMap(it => it.vilkårResultater)
                .map(it => it.id);

            const nylagedeIder = iderFraNyBehandling.filter(id => !iderFraGammelBehandling.includes(id));
            nylagedeIder.forEach(id => {
                ekspanderRad(id);
            });

            queryClient.setQueryData(queryKeys.behandling(nyBehandling), nyBehandling);
            queryClient.invalidateQueries({ queryKey: queryKeys.manglendeMerkinger(nyBehandling.behandlingId) });
        },
    });

    return (
        <Button
            type={'button'}
            variant={'tertiary'}
            onClick={() =>
                slettVilkårResultat({
                    behandlingId: behandling.behandlingId,
                    vilkårResultatId: vilkårResultat.id,
                    personIdent,
                })
            }
            loading={slettVilkårResultatIsPending}
            size={'medium'}
            icon={<TrashIcon />}
        >
            Fjern
        </Button>
    );
}
