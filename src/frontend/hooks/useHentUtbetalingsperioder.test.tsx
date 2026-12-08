import { hentUtbetalingsperioder } from '@api/hentUtbetalingsperioder';
import { useSkalObfuskereData } from '@hooks/useSkalObfuskereData';
import { renderHook, waitFor } from '@testing-library/react';
import { BEHANDLING_ID } from '@testutils/testdata/behandlingTestdata';
import { lagGrunnlagPerson } from '@testutils/testdata/personTestdata';
import { lagUtbetalingsperiode, lagUtbetalingsperiodeDetalj } from '@testutils/testdata/utbetalingsperiodeTestdata';
import { TestProviders } from '@testutils/testrender';
import { PersonType } from '@typer/person';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useHentUtbetalingsperioder } from './useHentUtbetalingsperioder';

vi.mock('@api/hentUtbetalingsperioder');
vi.mock('@hooks/useSkalObfuskereData');

beforeEach(() => {
    vi.mocked(useSkalObfuskereData).mockReturnValue(false);
});

afterEach(() => {
    vi.clearAllMocks();
});

describe('useHentUtbetalingsperioder', () => {
    test('henter utbetalingsperiodene for behandlingen', async () => {
        // Arrange
        const utbetalingsperioder = [lagUtbetalingsperiode()];
        vi.mocked(hentUtbetalingsperioder).mockResolvedValue(utbetalingsperioder);

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(hentUtbetalingsperioder).toHaveBeenCalledWith(BEHANDLING_ID);
        expect(result.current.data).toBe(utbetalingsperioder);
    });

    test('obfuskerer navn i hver utbetalingsperiode når obfuskering er slått på', async () => {
        // Arrange
        const utbetalingsperiode = lagUtbetalingsperiode({
            utbetalingsperiodeDetaljer: [
                lagGrunnlagPerson({ navn: 'Søker' }),
                lagGrunnlagPerson({ navn: 'Eldste barn', type: PersonType.BARN, fødselsdato: '2023-01-01' }),
                lagGrunnlagPerson({ navn: 'Yngste barn', type: PersonType.BARN, fødselsdato: '2024-01-01' }),
            ].map(person => lagUtbetalingsperiodeDetalj({ person })),
        });
        vi.mocked(hentUtbetalingsperioder).mockResolvedValue([
            utbetalingsperiode,
            { ...utbetalingsperiode, periodeFom: '2025-02-01' },
        ]);
        vi.mocked(useSkalObfuskereData).mockReturnValue(true);

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(
            result.current.data?.map(periode => periode.utbetalingsperiodeDetaljer.map(detalj => detalj.person.navn))
        ).toEqual([
            ['[1] Barn Barnesen', '[2] Barn Barnesen', 'Søker Søkersen'],
            ['[1] Barn Barnesen', '[2] Barn Barnesen', 'Søker Søkersen'],
        ]);
    });

    test('setter isError ved feil fra api-funksjon', async () => {
        // Arrange
        vi.mocked(hentUtbetalingsperioder).mockRejectedValue(new Error('Noe gikk galt'));

        // Act
        const { result } = renderHook(() => useHentUtbetalingsperioder(BEHANDLING_ID), {
            wrapper: TestProviders,
        });

        // Assert
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe('Noe gikk galt');
    });
});
