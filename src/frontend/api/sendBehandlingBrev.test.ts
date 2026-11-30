import { apiClient } from '@api/client/apiClient';
import { Brevmal } from '@sider/Fagsak/Behandling/Høyremeny/Brev/typer';
import { BehandlingId } from '@typer/behandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { sendBehandlingBrev } from './sendBehandlingBrev';

vi.mock('@api/client/apiClient', () => ({
    apiClient: {
        post: vi.fn(),
    },
}));

afterEach(() => {
    vi.clearAllMocks();
});

const behandlingId = BehandlingId.fra(1);
const payload = {
    mottakerIdent: '12345678910',
    multiselectVerdier: [],
    barnIBrev: [],
    brevmal: Brevmal.INNHENTE_OPPLYSNINGER,
};

describe('sendBehandlingBrev', () => {
    test('kaller apiClient.post med riktig URL og data', async () => {
        vi.mocked(apiClient.post).mockResolvedValue(undefined);

        await sendBehandlingBrev(behandlingId, payload);

        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/brev/send-brev/${behandlingId}`,
            data: payload,
        });
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(sendBehandlingBrev(behandlingId, payload)).rejects.toThrow('Noe gikk galt');
    });
});
