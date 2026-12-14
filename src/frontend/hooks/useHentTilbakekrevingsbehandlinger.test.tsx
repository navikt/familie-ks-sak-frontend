import { hentTilbakekrevingsbehandlinger } from '@api/hentTilbakekrevingsbehandlinger';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { renderHook, waitFor } from '@testing-library/react';
import { lagQueryClient } from '@testutils/queryClient';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { lagTilbakekrevingbehandling } from '@testutils/testdata/tilbakekrevingTestdata';
import { TestProviders } from '@testutils/testrender';
import type { ITilbakekrevingsbehandling } from '@typer/tilbakekrevingsbehandling';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useHentTilbakekrevingsbehandlinger } from './useHentTilbakekrevingsbehandlinger';

vi.mock('@api/hentTilbakekrevingsbehandlinger');

afterEach(() => {
    vi.clearAllMocks();
});

const tilbakekrevingsbehandlinger: ITilbakekrevingsbehandling[] = [lagTilbakekrevingbehandling()];

describe('useHentTilbakekrevingsbehandlinger', () => {
    test('henter tilbakekrevingsbehandlinger for fagsaken', async () => {
        // Arrange
        vi.mocked(hentTilbakekrevingsbehandlinger).mockResolvedValue(tilbakekrevingsbehandlinger);

        // Act
        const { result } = renderHook(() => useHentTilbakekrevingsbehandlinger(FAGSAK_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentTilbakekrevingsbehandlinger).toHaveBeenCalledWith(FAGSAK_ID);
        expect(result.current.data).toEqual(tilbakekrevingsbehandlinger);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        vi.mocked(hentTilbakekrevingsbehandlinger).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentTilbakekrevingsbehandlinger(FAGSAK_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });

    test('skal vise systemet laster mens forespørselen er underveis', async () => {
        // Arrange
        vi.mocked(hentTilbakekrevingsbehandlinger).mockResolvedValue(tilbakekrevingsbehandlinger);
        const queryClient = lagQueryClient();

        // Act
        const { result } = renderHook(() => useHentTilbakekrevingsbehandlinger(FAGSAK_ID), {
            wrapper: ({ children }) => <TestProviders queryClient={queryClient}>{children}</TestProviders>,
        });
        await waitFor(() => expect(result.current.isSuccess).toBe(true));

        // Assert
        const query = queryClient.getQueryCache().find({ queryKey: queryKeys.tilbakekrevingsbehandlinger(FAGSAK_ID) });
        expect(query?.meta?.[MetaKey.VIS_SYSTEMET_LASTER]).toBe(true);
    });
});
