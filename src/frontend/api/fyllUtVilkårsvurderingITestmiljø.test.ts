import { apiClient } from '@api/client/apiClient';
import { fyllUtVilkårsvurderingITestmiljø } from '@api/fyllUtVilkårsvurderingITestmiljø';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        put: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

describe('fyllUtVilkårsvurderingITestmiljø', () => {
    test('skal sende PUT-forespørsel til forvaltningsendepunktet for behandlingen', async () => {
        vi.mocked(apiClient.put).mockResolvedValueOnce('OK');

        const svar = await fyllUtVilkårsvurderingITestmiljø(BEHANDLING_ID);

        expect(apiClient.put).toHaveBeenCalledTimes(1);
        expect(apiClient.put).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/forvaltning/${BEHANDLING_ID}/fyll-ut-vilkarsvurdering`,
        });
        expect(svar).toEqual('OK');
    });

    test('skal håndtere feil', async () => {
        vi.mocked(apiClient.put).mockRejectedValueOnce(new Error('Noe gikk galt'));

        await expect(fyllUtVilkårsvurderingITestmiljø(BEHANDLING_ID)).rejects.toThrow('Noe gikk galt');
    });
});
