import { apiClient } from '@api/client/apiClient';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { slettEndretUtbetalingAndel } from './slettEndretUtbetalingAndel';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { delete: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(123);

describe('slettEndretUtbetalingAndel', () => {
    test('kaller DELETE med riktig URL, og får forventet resultat', async () => {
        // Arrange
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(apiClient.delete).mockResolvedValue(behandling);

        // Act
        const result = await slettEndretUtbetalingAndel(behandlingId, 456);

        // Assert
        expect(apiClient.delete).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/endretutbetalingandel/${behandlingId}/456`,
        });
        expect(result).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.delete).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(slettEndretUtbetalingAndel(behandlingId, 456)).rejects.toThrow();
    });
});
