import { MetaKey } from '@hooks/meta/metaKey';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import type { QueryClient } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagQueryClient } from '@testutils/queryClient';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { TestProviders } from '@testutils/testrender';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useOpprettFagsak } from './useOpprettFagsak';

let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <TestProviders queryClient={queryClient}>{children}</TestProviders>;
}

beforeEach(() => {
    queryClient = lagQueryClient();
});

const payload = { personIdent: '12345678910' };

describe('useOpprettFagsak', () => {
    test('skal opprette fagsak og kalle onSuccess med opprettet fagsak', async () => {
        // Arrange
        const fagsak = lagFagsak();

        let mottattPayload: unknown;

        server.use(
            http.post('/familie-ks-sak/api/fagsaker', async ({ request }) => {
                mottattPayload = await request.json();
                return HttpResponse.json(byggSuksessRessurs(fagsak));
            })
        );

        const onSuccess = vi.fn();

        const { result } = renderHook(() => useOpprettFagsak({ onSuccess }), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(mottattPayload).toEqual(payload);
        expect(result.current.data).toEqual(fagsak);
        expect(onSuccess).toHaveBeenCalledWith(fagsak, payload, undefined, expect.anything());
    });

    test('skal sette error dersom kallet feiler', async () => {
        // Arrange
        server.use(
            http.post('/familie-ks-sak/api/fagsaker', () => HttpResponse.json(byggFeiletRessurs('Noe gikk galt')))
        );

        const { result } = renderHook(() => useOpprettFagsak(), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });

    test('skal vise systemet laster mens forespørselen er underveis', async () => {
        // Arrange
        const { result } = renderHook(() => useOpprettFagsak(), { wrapper: Wrapper });

        // Act
        act(() => result.current.mutate(payload));

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        const [mutation] = queryClient.getMutationCache().getAll();
        expect(mutation?.meta?.[MetaKey.VIS_SYSTEMET_LASTER]).toBe(true);
    });
});
