import { apiClient } from '@api/client/apiClient';
import { opprettVilkårResultat } from '@api/opprettVilkårResultat';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { BehandlingId } from '@typer/behandling';
import { VilkårType } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(123);
const payload = { personIdent: '12345678910', vilkårType: VilkårType.BARNEHAGEPLASS };

describe('opprettVilkårResultat', () => {
    test('skal sende POST-forespørsel med riktig URL og data', async () => {
        const behandling = lagBehandling({ behandlingId });
        vi.mocked(apiClient.post).mockResolvedValueOnce(behandling);

        const svar = await opprettVilkårResultat(behandlingId, payload);

        expect(apiClient.post).toHaveBeenCalledTimes(1);
        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}`,
            data: payload,
        });
        expect(svar).toEqual(behandling);
    });

    test('skal kaste videre feilen dersom apiClient.post feiler', async () => {
        vi.mocked(apiClient.post).mockRejectedValueOnce(new Error('Noe gikk galt'));

        await expect(opprettVilkårResultat(behandlingId, payload)).rejects.toThrow('Noe gikk galt');
    });
});
