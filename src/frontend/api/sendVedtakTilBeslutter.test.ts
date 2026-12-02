import { RessursStatus } from '@navikt/familie-typer/dist/ressurs';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { sendVedtakTilBeslutter } from './sendVedtakTilBeslutter';

afterEach(() => {
    vi.clearAllMocks();
});

describe('sendVedtakTilBeslutter', () => {
    test('kaller request med riktig metode og URL, og får forventet resultat', async () => {
        // Arrange
        const behandling = lagBehandling();
        const behandlingId = behandling.behandlingId;

        const mockRequest = vi.fn().mockResolvedValue({
            status: RessursStatus.SUKSESS,
            data: behandling,
        });

        const parameters = {
            behandlingId,
            behandlendeEnhet: '4820',
        };

        // Act
        const result = await sendVedtakTilBeslutter(mockRequest, parameters);

        // Assert
        expect(mockRequest).toHaveBeenCalledWith({
            method: 'POST',
            url: `/familie-ks-sak/api/behandlinger/${parameters.behandlingId}/steg/foreslå-vedtak?behandlendeEnhet=${parameters.behandlendeEnhet}`,
        });
        expect(result).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        const mockRequest = vi.fn().mockResolvedValue({
            status: RessursStatus.FEILET,
            frontendFeilmelding: 'Noe gikk galt',
        });

        const parameters = {
            behandlingId: BEHANDLING_ID,
            behandlendeEnhet: '4820',
        };

        // Act & assert
        await expect(sendVedtakTilBeslutter(mockRequest, parameters)).rejects.toThrow();
    });
});
