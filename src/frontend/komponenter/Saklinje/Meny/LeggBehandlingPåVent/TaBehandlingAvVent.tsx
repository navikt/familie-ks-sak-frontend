import { useBehandling } from '@hooks/useBehandling';

import { ActionMenu } from '@navikt/ds-react';
import { hentBehandlingPåVent } from '@typer/behandling';

interface Props {
    åpneModal: () => void;
}

export function TaBehandlingAvVent({ åpneModal }: Props) {
    const behandling = useBehandling();

    if (!hentBehandlingPåVent(behandling)) {
        return null;
    }

    return <ActionMenu.Item onSelect={åpneModal}>Fortsett behandling</ActionMenu.Item>;
}
