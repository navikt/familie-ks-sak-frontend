import { queryKeys } from '@hooks/keys/queryKeys';
import { MetaKey } from '@hooks/meta/metaKey';
import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { server } from '@testutils/mocks/node';
import { lagTestQueryClient } from '@testutils/testrender';
import { FeatureToggle } from '@typer/featureToggles';
import { logger } from '@utils/logger';
import { HttpResponse, http } from 'msw';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useHentFeatureToggles } from './useHentFeatureToggles';

let queryClient: QueryClient;

function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    queryClient = lagTestQueryClient();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('useHentFeatureToggles', () => {
    test('skal hente feature toggles', async () => {
        // Arrange
        const featureToggles = { [FeatureToggle.kanBehandleTekniskEndring]: true };

        server.use(
            http.post('/familie-ks-sak/api/featuretoggles', () => HttpResponse.json(byggSuksessRessurs(featureToggles)))
        );

        // Act
        const { result } = renderHook(() => useHentFeatureToggles(), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual(featureToggles);
    });

    test('skal skru av alle feature toggles og logge advarsel når kallet feiler', async () => {
        // Arrange
        server.use(
            http.post('/familie-ks-sak/api/featuretoggles', () => HttpResponse.json(byggFeiletRessurs('Noe gikk galt')))
        );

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
        // Act
        const { result } = renderHook(() => useHentFeatureToggles(), { wrapper: Wrapper });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        const query = queryClient.getQueryCache().find({ queryKey: queryKeys.featureToggles() });
        expect(query?.meta?.[MetaKey.VIS_SYSTEMET_LASTER]).toBe(true);
    });
});
