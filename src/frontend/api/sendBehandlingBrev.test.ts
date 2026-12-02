import { apiClient } from '@api/client/apiClient';
import { Brevmal } from '@sider/Fagsak/Behandling/Høyremeny/Brev/typer';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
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

const payload = {
    mottakerIdent: '12345678910',
    multiselectVerdier: [],
    barnIBrev: [],
    brevmal: Brevmal.INNHENTE_OPPLYSNINGER,
};

describe('sendBehandlingBrev', () => {
    test('kaller apiClient.post med riktig URL og data', async () => {
        vi.mocked(apiClient.post).mockResolvedValue(undefined);

        await sendBehandlingBrev(BEHANDLING_ID, payload);

        expect(apiClient.post).toHaveBeenCalledWith({
            url: `/familie-ks-sak/api/brev/send-brev/${BEHANDLING_ID}`,
            data: payload,
        });
    });

    test('kaster feil ved avvist promise', async () => {
        vi.mocked(apiClient.post).mockRejectedValue(new Error('Noe gikk galt'));

        await expect(sendBehandlingBrev(BEHANDLING_ID, payload)).rejects.toThrow('Noe gikk galt');
    });
});
