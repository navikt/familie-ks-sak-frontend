import { slettEndretUtbetalingAndel } from '@api/slettEndretUtbetalingAndel';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { TestProviders } from '@testutils/testrender';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { useSlettEndretUtbetalingAndel } from './useSlettEndretUtbetalingAndel';
import { useSlettEndretUtbetalingAndelIsPending } from './useSlettEndretUtbetalingAndelIsPending';

vi.mock('@api/slettEndretUtbetalingAndel');

afterEach(() => {
    vi.clearAllMocks();
});

describe('useSlettEndretUtbetalingAndel', () => {
    test('kaller slettEndretUtbetalingAndel med riktige parametre', async () => {
        // Arrange
        const behandling = lagBehandling();
        const parametre = { behandlingId: behandling.behandlingId, endretUtbetalingAndelId: 456 };

        vi.mocked(slettEndretUtbetalingAndel).mockResolvedValue(behandling);

        const { result } = renderHook(() => useSlettEndretUtbetalingAndel(parametre), { wrapper: TestProviders });

        // Act
        result.current.mutate();

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(slettEndretUtbetalingAndel).toHaveBeenCalledWith(behandling.behandlingId, 456);
        expect(result.current.data).toEqual(behandling);
    });

    test('Skal håndtere feil', async () => {
        // Arrange
        const parametre = { behandlingId: BEHANDLING_ID, endretUtbetalingAndelId: 456 };

        vi.mocked(slettEndretUtbetalingAndel).mockRejectedValue(new Error('Noe gikk galt'));

        const { result } = renderHook(() => useSlettEndretUtbetalingAndel(parametre), { wrapper: TestProviders });

        // Act
        result.current.mutate();

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });

    test('isPending-hook er true kun for andelen som slettes', async () => {
        // Arrange
        const behandling = lagBehandling();
        const parametre = { behandlingId: behandling.behandlingId, endretUtbetalingAndelId: 456 };

        let resolve: (behandling: ReturnType<typeof lagBehandling>) => void = () => {};

        vi.mocked(slettEndretUtbetalingAndel).mockReturnValue(new Promise(r => (resolve = r)));

        const { result } = renderHook(
            () => ({
                mutation: useSlettEndretUtbetalingAndel(parametre),
                isPending: useSlettEndretUtbetalingAndelIsPending(456),
                annenIsPending: useSlettEndretUtbetalingAndelIsPending(789),
            }),
            { wrapper: TestProviders }
        );

        // Act
        result.current.mutation.mutate();

        // Assert
        await waitFor(() => expect(result.current.isPending).toBe(true));
        expect(result.current.annenIsPending).toBe(false);

        resolve(behandling);
        await waitFor(() => expect(result.current.isPending).toBe(false));
    });
});
