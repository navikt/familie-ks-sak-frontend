import { hentFeatureToggles } from '@api/hentFeatureToggles';
import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { lagTestQueryClient } from '@testutils/testrender';
import { FeatureToggle } from '@typer/featureToggles';
import { logger } from '@utils/logger';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useHentFeatureToggles } from './useHentFeatureToggles';

vi.mock('@api/hentFeatureToggles');

let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    queryClient = lagTestQueryClient();
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
});

describe('useHentFeatureToggles', () => {
    test('skal hente feature toggles', async () => {
        // Arrange
        const featureToggles = { [FeatureToggle.kanBehandleTekniskEndring]: true };

        vi.mocked(hentFeatureToggles).mockResolvedValue(featureToggles);

        // Act
        const { result } = renderHook(() => useHentFeatureToggles(), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentFeatureToggles).toHaveBeenCalledTimes(1);
        expect(result.current.data).toBe(featureToggles);
    });

    test('skal skru av alle feature toggles og logge advarsel når kallet feiler', async () => {
        // Arrange
        vi.mocked(hentFeatureToggles).mockRejectedValue(new Error('Noe gikk galt'));

        const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => {});

        // Act
        const { result } = renderHook(() => useHentFeatureToggles(), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual(
            Object.fromEntries(Object.values(FeatureToggle).map(toggle => [toggle, false]))
        );
        expect(warnSpy).toHaveBeenCalledWith(
            'Kunne ikke laste feature toggles, faller tilbake til alle av: Noe gikk galt',
            expect.anything()
        );
    });

    test('skal vise systemet laster mens forespørselen er underveis', async () => {
        // Arrange
        vi.mocked(hentFeatureToggles).mockResolvedValue({});

        // Act
        const { result } = renderHook(() => useHentFeatureToggles(), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        const query = queryClient.getQueryCache().find({ queryKey: queryKeys.featureToggles() });
        expect(query?.meta?.[MetaKey.VIS_SYSTEMET_LASTER]).toBe(true);
    });
});
