import { apiClient } from '@api/client/apiClient';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { hentBehandling } from './hentBehandling';

vi.mock('@api/client/apiClient', () => ({
    apiClient: { get: vi.fn() },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(1);
const behandling = lagBehandling({ behandlingId });

describe('hentBehandling', () => {
    test('kaller GET med riktig URL, og får forventet resultat', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockResolvedValue(behandling);

        // Act
        const result = await hentBehandling({ behandlingId });

        // Assert
        expect(apiClient.get).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/behandlinger/${behandlingId}`,
        });
        expect(result).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(apiClient.get).mockRejectedValue(new Error('Noe gikk galt'));

        // Act & assert
        await expect(hentBehandling({ behandlingId })).rejects.toThrow('Noe gikk galt');
    });
});
