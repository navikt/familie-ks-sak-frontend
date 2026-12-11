import { hentHistorikkinnslag } from '@api/hentHistorikkinnslag';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { lagHistorikkinnslagDto } from '@testutils/testdata/historikkinnslagTestdata';
import { lagTestQueryClient } from '@testutils/testrender';
import { LoggType } from '@typer/logg';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useHentHistorikkinnslag } from './useHentHistorikkinnslag';
import { useSkalObfuskereData } from './useSkalObfuskereData';

vi.mock('@api/hentHistorikkinnslag');
vi.mock('@hooks/useSkalObfuskereData');

let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    queryClient = lagTestQueryClient();
    vi.mocked(useSkalObfuskereData).mockReturnValue(false);
});

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentHistorikkinnslag', () => {
    test('skal hente historikkinnslag for behandlingen og mappe dem til visningsformat', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        vi.mocked(hentHistorikkinnslag).mockResolvedValue([lagHistorikkinnslagDto({ behandlingId })]);

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentHistorikkinnslag).toHaveBeenCalledExactlyOnceWith(behandlingId);
        expect(result.current.data).toEqual([
            {
                id: '1',
                dato: '01.01.26 12:00',
                utførtAv: 'Sak Saksbehandler',
                rolle: 'SAKSBEHANDLER',
                tittel: 'Brevmottaker lagt til',
                beskrivelse: 'Brevmottaker Brevmottakersen',
            },
        ]);
    });

    test('skal fjerne teksten på brevmottakerinnslag når data skal obfuskeres', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        vi.mocked(hentHistorikkinnslag).mockResolvedValue([
            lagHistorikkinnslagDto({ behandlingId, id: 1 }),
            lagHistorikkinnslagDto({
                behandlingId,
                id: 2,
                type: LoggType.BEHANDLING_OPPRETTET,
                tekst: 'Behandlingen er opprettet',
            }),
        ]);

        vi.mocked(useSkalObfuskereData).mockReturnValue(true);

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data?.map(innslag => innslag.beskrivelse)).toEqual(['', 'Behandlingen er opprettet']);
    });

    test('skal sette error dersom kallet feiler', async () => {
        // Arrange
        const { behandlingId } = lagBehandling();

        const feil = new Error('Noe gikk galt');

        vi.mocked(hentHistorikkinnslag).mockRejectedValue(feil);

        // Act
        const { result } = renderHook(() => useHentHistorikkinnslag(behandlingId), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error).toBe(feil);
    });
});
