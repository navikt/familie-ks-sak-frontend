import { apiClient } from '@api/client/apiClient';
import { fyllUtVilkårsvurderingITestmiljø } from '@api/fyllUtVilkårsvurderingITestmiljø';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        put: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(123);

describe('fyllUtVilkårsvurderingITestmiljø', () => {
    test('skal sende PUT-forespørsel til forvaltningsendepunktet for behandlingen', async () => {
        vi.mocked(apiClient.put).mockResolvedValueOnce('OK');

        const svar = await fyllUtVilkårsvurderingITestmiljø(behandlingId);

        expect(apiClient.put).toHaveBeenCalledTimes(1);
        expect(apiClient.put).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/forvaltning/${behandlingId}/fyll-ut-vilkarsvurdering`,
        });
        expect(svar).toEqual('OK');
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.put).mockRejectedValueOnce(new Error('Noe gikk galt'));

        await expect(fyllUtVilkårsvurderingITestmiljø(behandlingId)).rejects.toThrow('Noe gikk galt');
    });
});
