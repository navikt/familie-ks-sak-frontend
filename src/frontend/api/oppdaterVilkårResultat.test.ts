import { apiClient } from '@api/client/apiClient';
import { oppdaterVilkårResultat } from '@api/oppdaterVilkårResultat';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagVilkårResultat } from '@testutils/testdata/vilkårResultatTestdata';
import type { IEndreVilkårResultat } from '@typer/vilkår';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        put: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const endreVilkårResultat: IEndreVilkårResultat = {
    personIdent: '12345678910',
    endretVilkårResultat: lagVilkårResultat({ id: 7 }),
};

describe('oppdaterVilkårResultat', () => {
    test('skal sende PUT-forespørsel med riktig URL og data', async () => {
        const behandling = lagBehandling();
        const behandlingId = behandling.behandlingId;

        vi.mocked(apiClient.put).mockResolvedValueOnce(behandling);

        const svar = await oppdaterVilkårResultat(behandlingId, endreVilkårResultat);

        expect(apiClient.put).toHaveBeenCalledTimes(1);
        expect(apiClient.put).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/vilkårsvurdering/${behandlingId}`,
            data: endreVilkårResultat,
        });
        expect(svar).toEqual(behandling);
    });

    test('skal kaste videre feilen dersom apiClient.put feiler', async () => {
        vi.mocked(apiClient.put).mockRejectedValueOnce(new Error('Noe gikk galt'));

        await expect(oppdaterVilkårResultat(BEHANDLING_ID, endreVilkårResultat)).rejects.toThrow('Noe gikk galt');
    });
});
