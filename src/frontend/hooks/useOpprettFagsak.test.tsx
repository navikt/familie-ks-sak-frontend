import { opprettFagsak } from '@api/opprettFagsak';
import { MetaKey } from '@hooks/meta/metaKey';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagTestQueryClient } from '@testutils/testrender';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useOpprettFagsak } from './useOpprettFagsak';

vi.mock('@api/opprettFagsak');

let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    queryClient = lagTestQueryClient();
});

afterEach(() => {
    vi.clearAllMocks();
});

const payload = { personIdent: '12345678910' };

describe('useOpprettFagsak', () => {
    test('skal opprette fagsak og kalle onSuccess med opprettet fagsak', async () => {
        // Arrange
        const fagsak = lagFagsak();

        vi.mocked(opprettFagsak).mockResolvedValue(fagsak);

        const onSuccess = vi.fn();

        const { result } = renderHook(() => useOpprettFagsak({ onSuccess }), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(opprettFagsak).toHaveBeenCalledExactlyOnceWith(payload);
        expect(result.current.data).toBe(fagsak);
        expect(onSuccess).toHaveBeenCalledWith(fagsak, payload, undefined, expect.anything());
    });

    test('skal sette error dersom kallet feiler', async () => {
        // Arrange
        const feil = new Error('Noe gikk galt');

        vi.mocked(opprettFagsak).mockRejectedValue(feil);

        const { result } = renderHook(() => useOpprettFagsak(), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error).toBe(feil);
    });

    test('skal vise systemet laster mens forespørselen er underveis', async () => {
        // Arrange
        vi.mocked(opprettFagsak).mockResolvedValue(lagFagsak());

        const { result } = renderHook(() => useOpprettFagsak(), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        const [mutation] = queryClient.getMutationCache().getAll();
        expect(mutation?.meta?.[MetaKey.VIS_SYSTEMET_LASTER]).toBe(true);
    });
});
