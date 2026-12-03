import { useBehandling } from '@hooks/useBehandling';
import { ActionMenu } from '@navikt/ds-react';
import { BehandlingStatus, hentBehandlingPåVent } from '@typer/behandling';

interface Props {
    åpneModal: () => void;
}

export function SettEllerOppdaterVenting({ åpneModal }: Props) {
    const behandling = useBehandling();

    if (behandling.status !== BehandlingStatus.UTREDES) {
        return null;
    }

    const erBehandlingAlleredePåVent = !!hentBehandlingPåVent(behandling);

    return (
        <ActionMenu.Item onSelect={åpneModal}>
            {erBehandlingAlleredePåVent ? 'Endre ventende behandling' : 'Sett behandling på vent'}
        </ActionMenu.Item>
    );
}
