import { useBehandling } from '@hooks/useBehandling';
import { useErLesevisning } from '@hooks/useErLesevisning';
import { BodyShort, Button, Dialog, Fieldset, InlineMessage, Label, VStack } from '@navikt/ds-react';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';
import { FormProvider } from 'react-hook-form';

import { useEndringstidspunktDialogContext } from './EndringstidspunktDialogContext';
import { EndringstidspunktField } from './EndringstidspunktField';
import { useEndringstidspunktForm } from './useEndringstidspunktForm';

const FORM_ID = 'endringstidspunkt-form';

function formaterDato(endringstidspunkt: string) {
    return isoStringTilFormatertString({ isoString: endringstidspunkt, tilFormat: Datoformat.DATO });
}

export function EndringstidspunktDialog() {
    const behandling = useBehandling();
    const erLesevisning = useErLesevisning();

    const { erDialogÅpen, lukkDialog } = useEndringstidspunktDialogContext();

    const { form, onSubmit } = useEndringstidspunktForm();

    const {
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = form;

    const endringstidspunkt = behandling.endringstidspunkt;

    function onLukkDialog() {
        if (isSubmitting) {
            return;
        }
        lukkDialog();
        reset();
    }

    return (
        <Dialog open={erDialogÅpen} onOpenChange={onLukkDialog}>
            <Dialog.Popup width={'35rem'} closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>Oppdater endringstidspunkt</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <FormProvider {...form}>
                        <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)}>
                            <VStack gap={'space-24'}>
                                <InlineMessage status={'info'}>
                                    Dersom du ønsker å vise perioder som er filtrert bort i vedtaksbildet, kan du
                                    oppdatere endringstidspunktet tilbake i tid.
                                </InlineMessage>
                                <VStack gap={'space-4'}>
                                    <Label>Endringstidspunkt</Label>
                                    {endringstidspunkt && <BodyShort>{formaterDato(endringstidspunkt)}</BodyShort>}
                                    {!endringstidspunkt && <BodyShort>Ingen endringstidspunkt</BodyShort>}
                                </VStack>
                                <Fieldset
                                    error={errors.root?.message}
                                    legend={'Oppdater endringstidspunkt'}
                                    hideLegend={true}
                                    errorPropagation={false}
                                >
                                    <EndringstidspunktField />
                                </Fieldset>
                            </VStack>
                        </form>
                    </FormProvider>
                </Dialog.Body>
                <Dialog.Footer>
                    <Button type={'button'} variant={'tertiary'} onClick={onLukkDialog} disabled={isSubmitting}>
                        {erLesevisning ? 'Lukk' : 'Avbryt'}
                    </Button>
                    {!erLesevisning && (
                        <Button form={FORM_ID} type={'submit'} variant={'primary'} loading={isSubmitting}>
                            Oppdater
                        </Button>
                    )}
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
}
