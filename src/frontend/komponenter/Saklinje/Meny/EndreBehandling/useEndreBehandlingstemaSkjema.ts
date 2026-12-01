import { queryKeys } from '@hooks/keys/queryKeys';
import { useBehandling } from '@hooks/useBehandling';
import { useConfirmBrowserRefresh } from '@hooks/useConfirmBrowserRefresh';
import { useOppdaterBehandlingstema } from '@hooks/useOppdaterBehandlingstema';
import { useQueryClient } from '@tanstack/react-query';
import { type IBehandlingstema, tilBehandlingstema } from '@typer/behandlingstema';
import { useForm } from 'react-hook-form';

export enum EndreBehandlingstemaFelt {
    BEHANDLINGSTEMA = 'behandlingstema',
}

export interface EndreBehandlingstemaFormValues {
    [EndreBehandlingstemaFelt.BEHANDLINGSTEMA]: IBehandlingstema;
}

interface Props {
    lukkModal: () => void;
}

export const useEndreBehandlingstemaSkjema = ({ lukkModal }: Props) => {
    const queryClient = useQueryClient();
    const behandling = useBehandling();

    const { mutateAsync: oppdaterBehandlingstema } = useOppdaterBehandlingstema();

    const eksisterendeBehandlingstema = tilBehandlingstema(behandling.kategori)!;

    const form = useForm<EndreBehandlingstemaFormValues>({
        values: {
            [EndreBehandlingstemaFelt.BEHANDLINGSTEMA]: eksisterendeBehandlingstema,
        },
    });

    const {
        setError,
        formState: { isDirty },
    } = form;

    useConfirmBrowserRefresh({ enabled: isDirty });

    const onSubmit = async (values: EndreBehandlingstemaFormValues) => {
        const { behandlingstema } = values;

        const oppdaterBehandlingstemaParameters = {
            behandlingKategori: behandlingstema.kategori,
            behandlingId: behandling.behandlingId,
        };

        return oppdaterBehandlingstema(oppdaterBehandlingstemaParameters)
            .then(behandling => {
                queryClient.setQueryData(queryKeys.behandling(behandling), behandling);
                lukkModal();
            })
            .catch((e: unknown) =>
                setError('root', {
                    message: e instanceof Error ? e.message : 'Teknisk feil ved endring av behandlingstema.',
                })
            );
    };
    return {
        form,
        onSubmit,
    };
};
