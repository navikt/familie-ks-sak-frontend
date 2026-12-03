import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useTaBehandlingAvVent } from '@hooks/useTaBehandlingAvVent';
import { BodyShort, Box, Button, LocalAlert, Modal } from '@navikt/ds-react';
import { useQueryClient } from '@tanstack/react-query';
import { hentBehandlingPåVent, settPåVentÅrsaker } from '@typer/behandling';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';

interface Props {
    lukkModal: () => void;
}

export function TaBehandlingAvVentModal({ lukkModal }: Props) {
    const queryClient = useQueryClient();
    const behandling = useBehandling();
    const behandlingPåVent = hentBehandlingPåVent(behandling);

    const {
        mutate: taBehandlingAvVent,
        isPending,
        error,
    } = useTaBehandlingAvVent({
        onSuccess: behandling => {
            queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
            lukkModal();
        },
    });

    return (
        <Modal
            header={{ heading: 'Fortsett behandling', size: 'small' }}
            open
            onClose={lukkModal}
            width={'35rem'}
            portal
        >
            <Modal.Body>
                <BodyShort>
                    Behandlingen er satt på vent.
                    {behandlingPåVent && ` Årsak: ${settPåVentÅrsaker[behandlingPåVent.årsak]}. `}
                </BodyShort>
                <BodyShort>
                    {`Frist: ${isoStringTilFormatertString({
                        isoString: behandlingPåVent?.frist,
                        tilFormat: Datoformat.DATO,
                    })}. `}
                    Gå via meny for å endre årsak og frist på ventende behandling.
                </BodyShort>

                <Box marginBlock={'space-16'}>
                    <BodyShort>Ønsker du å fortsette behandlingen?</BodyShort>
                </Box>

                {error && (
                    <Box paddingBlock={'space-0 space-16'}>
                        <LocalAlert status="error">
                            <LocalAlert.Header>
                                <LocalAlert.Title>{error.message}</LocalAlert.Title>
                            </LocalAlert.Header>
                        </LocalAlert>
                    </Box>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button
                    variant="primary"
                    size="small"
                    onClick={() => taBehandlingAvVent(behandling.behandlingId)}
                    loading={isPending}
                >
                    Ja, fortsett
                </Button>
                <Button variant="tertiary" onClick={lukkModal}>
                    Nei
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
