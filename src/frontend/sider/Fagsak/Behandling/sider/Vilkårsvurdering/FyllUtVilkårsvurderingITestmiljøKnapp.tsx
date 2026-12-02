import { useBehandlingId } from '@hooks/useBehandlingId';
import { useFyllUtVilkårsvurderingITestmiljø } from '@hooks/useFyllUtVilkårsvurderingITestmiljø';
import { Box, Button } from '@navikt/ds-react';
import { erProd } from '@utils/miljø';

export function FyllUtVilkårsvurderingITestmiljøKnapp() {
    const behandlingId = useBehandlingId();

    const { mutate: fyllUtVilkårsvurdering, isPending } = useFyllUtVilkårsvurderingITestmiljø({
        onSuccess: () => window.location.reload(),
    });

    function onFyllUtVilkårsvurderingClicked() {
        if (erProd()) {
            return;
        }
        fyllUtVilkårsvurdering({ behandlingId });
    }

    return (
        <Box marginBlock={'space-32 space-0'}>
            <Button size={'small'} loading={isPending} onClick={onFyllUtVilkårsvurderingClicked}>
                Fyll ut vilkårsvurdering
            </Button>
        </Box>
    );
}
