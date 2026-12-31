import { QueryClient, type QueryKey } from '@tanstack/react-query';
import { ANNEN_BEHANDLING_ID, BEHANDLING_ID, lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { ANNEN_FAGSAK_ID, FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { beforeEach, describe, expect, test } from 'vitest';

import { queryKeys } from './queryKeys';

const ident = '12345678910';
const annenIdent = '10987654321';
const vedtaksperiodeId = 100;
const annenVedtaksperiodeId = 200;

const fagsaknøkler = {
    harÅpenTilbakekreving: queryKeys.harÅpenTilbakekreving(FAGSAK_ID),
    klagebehandlinger: queryKeys.klagebehandlinger(FAGSAK_ID),
    kontantstøttebehandlinger: queryKeys.kontantstøttebehandlinger(FAGSAK_ID),
    tilbakekrevingsbehandlinger: queryKeys.tilbakekrevingsbehandlinger(FAGSAK_ID),
};

const behandlingsnøkler = {
    brevmottakere: queryKeys.brevmottakere(BEHANDLING_ID),
    endretUtbetalingAndeler: queryKeys.endretUtbetalingAndeler(BEHANDLING_ID),
    feilutbetaltValuta: queryKeys.feilutbetaltValuta(BEHANDLING_ID),
    genererteBrevbegrunnelser: queryKeys.genererteBrevbegrunnelser(BEHANDLING_ID, vedtaksperiodeId),
    historikkinnslag: queryKeys.historikkinnslag(BEHANDLING_ID),
    korrigertEtterbetaling: queryKeys.korrigertEtterbetaling(BEHANDLING_ID),
    korrigertVedtak: queryKeys.korrigertVedtak(BEHANDLING_ID),
    manglendeMerkinger: queryKeys.manglendeMerkinger(BEHANDLING_ID),
    personerMedUgyldigEtterbetalingsperiode: queryKeys.personerMedUgyldigEtterbetalingsperiode(BEHANDLING_ID),
    refusjonEøs: queryKeys.refusjonEøs(BEHANDLING_ID),
    sammensattKontrollsak: queryKeys.sammensattKontrollsak(BEHANDLING_ID),
    simulering: queryKeys.simulering(BEHANDLING_ID),
    tilbakekreving: queryKeys.tilbakekreving(BEHANDLING_ID),
    totrinnskontroll: queryKeys.totrinnskontroll(BEHANDLING_ID),
    utbetalingsperioder: queryKeys.utbetalingsperioder(BEHANDLING_ID),
    vedtak: queryKeys.vedtak(BEHANDLING_ID),
    vedtaksperioder: queryKeys.vedtaksperioder(BEHANDLING_ID),
};

const frittståendeNøkler = {
    alleBegrunnelser: queryKeys.alleBegrunnelser(),
    barnehagebarn: queryKeys.barnehagebarn({ sortBy: 'navn', sortAsc: true, kunLøpendeAndel: false }),
    bydeler: queryKeys.bydeler(),
    endretUtbetalingBegrunnelser: queryKeys.endretUtbetalingBegrunnelser(),
    featureToggles: queryKeys.featureToggles(),
    personEnkel: queryKeys.personEnkel(ident),
    saksbehandler: queryKeys.saksbehandler(),
    versjonsinfoBackend: queryKeys.versjonsinfoBackend(),
    versjonsinfoFrontend: queryKeys.versjonsinfoFrontend(),
};

describe('queryKeys', () => {
    let queryClient: QueryClient;

    function leggTilQueries(...nøkler: QueryKey[]) {
        for (const nøkkel of nøkler) {
            queryClient.setQueryData(nøkkel, 'data');
        }
    }

    function erInvalidert(nøkkel: QueryKey) {
        const state = queryClient.getQueryState(nøkkel);
        if (!state) {
            throw new Error(`Query ${JSON.stringify(nøkkel)} finnes ikke i QueryClient`);
        }
        return state.isInvalidated;
    }

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: {
                queries: {
                    gcTime: Number.POSITIVE_INFINITY,
                },
                mutations: {
                    gcTime: Number.POSITIVE_INFINITY,
                },
            },
        });
    });

    test.each(Object.entries(fagsaknøkler))('skal invalidere %s når fagsaken invalideres', async (_, nøkkel) => {
        // Arrange
        leggTilQueries(queryKeys.fagsak(FAGSAK_ID), nøkkel);

        // Act
        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });

        // Assert
        expect(erInvalidert(nøkkel)).toBe(true);
    });

    test.each(Object.entries(behandlingsnøkler))(
        'skal invalidere %s når behandlingen invalideres',
        async (_, nøkkel) => {
            // Arrange
            leggTilQueries(queryKeys.behandling(BEHANDLING_ID), nøkkel);

            // Act
            await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(BEHANDLING_ID) });

            // Assert
            expect(erInvalidert(nøkkel)).toBe(true);
        }
    );

    test('skal invalidere genererte brevbegrunnelser for alle vedtaksperioder når vedtaksperiodene invalideres', async () => {
        // Arrange
        const brevbegrunnelser = queryKeys.genererteBrevbegrunnelser(BEHANDLING_ID, vedtaksperiodeId);
        const andreBrevbegrunnelser = queryKeys.genererteBrevbegrunnelser(BEHANDLING_ID, annenVedtaksperiodeId);

        leggTilQueries(
            queryKeys.behandling(BEHANDLING_ID),
            queryKeys.vedtaksperioder(BEHANDLING_ID),
            brevbegrunnelser,
            andreBrevbegrunnelser
        );

        // Act
        await queryClient.invalidateQueries({ queryKey: queryKeys.vedtaksperioder(BEHANDLING_ID) });

        // Assert
        expect(erInvalidert(brevbegrunnelser)).toBe(true);
        expect(erInvalidert(andreBrevbegrunnelser)).toBe(true);
        expect(erInvalidert(queryKeys.behandling(BEHANDLING_ID))).toBe(false);
    });

    test('skal kun invalidere genererte brevbegrunnelser for én vedtaksperiode', async () => {
        // Arrange
        const brevbegrunnelser = queryKeys.genererteBrevbegrunnelser(BEHANDLING_ID, vedtaksperiodeId);
        const andreBrevbegrunnelser = queryKeys.genererteBrevbegrunnelser(BEHANDLING_ID, annenVedtaksperiodeId);

        leggTilQueries(
            queryKeys.behandling(BEHANDLING_ID),
            queryKeys.vedtaksperioder(BEHANDLING_ID),
            brevbegrunnelser,
            andreBrevbegrunnelser
        );

        // Act
        await queryClient.invalidateQueries({ queryKey: brevbegrunnelser });

        // Assert
        expect(erInvalidert(brevbegrunnelser)).toBe(true);
        expect(erInvalidert(andreBrevbegrunnelser)).toBe(false);
        expect(erInvalidert(queryKeys.vedtaksperioder(BEHANDLING_ID))).toBe(false);
        expect(erInvalidert(queryKeys.behandling(BEHANDLING_ID))).toBe(false);
    });

    test('skal ikke invalidere forelder når en underliggende nøkkel invalideres', async () => {
        // Arrange
        leggTilQueries(queryKeys.fagsak(FAGSAK_ID), queryKeys.behandling(BEHANDLING_ID));

        // Act
        await queryClient.invalidateQueries({ queryKey: fagsaknøkler.klagebehandlinger });
        await queryClient.invalidateQueries({ queryKey: behandlingsnøkler.simulering });

        // Assert
        expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(false);
        expect(erInvalidert(queryKeys.behandling(BEHANDLING_ID))).toBe(false);
    });

    test('skal ikke invalidere nøkler for andre personer, fagsaker eller behandlinger', async () => {
        // Arrange
        const annenPerson = queryKeys.person(annenIdent);
        const annenFagsaksKlagebehandlinger = queryKeys.klagebehandlinger(ANNEN_FAGSAK_ID);
        const annenBehandlingsSimulering = queryKeys.simulering(ANNEN_BEHANDLING_ID);

        leggTilQueries(annenPerson, annenFagsaksKlagebehandlinger, annenBehandlingsSimulering);

        // Act
        await queryClient.invalidateQueries({ queryKey: queryKeys.person(ident) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(BEHANDLING_ID) });

        // Assert
        expect(erInvalidert(annenPerson)).toBe(false);
        expect(erInvalidert(annenFagsaksKlagebehandlinger)).toBe(false);
        expect(erInvalidert(annenBehandlingsSimulering)).toBe(false);
    });

    test('skal ikke invalidere frittstående nøkler når person, fagsak eller behandling invalideres', async () => {
        // Arrange
        leggTilQueries(...Object.values(frittståendeNøkler));

        // Act
        await queryClient.invalidateQueries({ queryKey: queryKeys.person(ident) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(BEHANDLING_ID) });

        // Assert
        for (const nøkkel of Object.values(frittståendeNøkler)) {
            expect(erInvalidert(nøkkel)).toBe(false);
        }
    });

    test('skal gi samme behandlingsnøkkel for behandling som for behandlingId', () => {
        // Arrange
        const behandling = lagBehandling();

        // Act
        const nøkkelFraBehandling = queryKeys.behandling(behandling);
        const nøkkelFraBehandlingId = queryKeys.behandling(behandling.behandlingId);

        // Assert
        expect(nøkkelFraBehandling).toEqual(nøkkelFraBehandlingId);
    });

    test('skal ha unike nøkler', () => {
        // Arrange
        const alleNøkler = [
            queryKeys.person(ident),
            queryKeys.fagsak(FAGSAK_ID),
            queryKeys.behandling(BEHANDLING_ID),
            ...Object.values(fagsaknøkler),
            ...Object.values(behandlingsnøkler),
            ...Object.values(frittståendeNøkler),
        ];

        // Act
        const unikeNøkler = new Set(alleNøkler.map(nøkkel => JSON.stringify(nøkkel)));

        // Assert
        expect(unikeNøkler.size).toBe(alleNøkler.length);
    });

    test('skal teste alle nøkler i queryKeys', () => {
        // Arrange
        const testedeNøkler = [
            'person',
            'fagsak',
            'behandling',
            ...Object.keys(fagsaknøkler),
            ...Object.keys(behandlingsnøkler),
            ...Object.keys(frittståendeNøkler),
        ];

        // Act
        const alleNøkler = Object.keys(queryKeys);

        // Assert
        expect(testedeNøkler.sort()).toEqual(alleNøkler.sort());
    });
});
