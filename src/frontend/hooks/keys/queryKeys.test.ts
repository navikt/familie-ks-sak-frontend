import { QueryClient, type QueryKey } from '@tanstack/react-query';
import { lagBehandling } from '@testutils/testdata/behandlingTestdata';
import { ANNEN_FAGSAK_ID, FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { BehandlingId } from '@typer/behandling';
import { beforeEach, describe, expect, test } from 'vitest';

import { queryKeys } from './queryKeys';

const ident = '12345678910';
const annenIdent = '10987654321';
const behandlingId = BehandlingId.fra(10);
const annenBehandlingId = BehandlingId.fra(20);
const vedtaksperiodeId = 100;
const annenVedtaksperiodeId = 200;

const fagsaknøkler = {
    harÅpenTilbakekreving: queryKeys.harÅpenTilbakekreving(FAGSAK_ID),
    klagebehandlinger: queryKeys.klagebehandlinger(FAGSAK_ID),
    kontantstøttebehandlinger: queryKeys.kontantstøttebehandlinger(FAGSAK_ID),
    tilbakekrevingsbehandlinger: queryKeys.tilbakekrevingsbehandlinger(FAGSAK_ID),
};

const behandlingsnøkler = {
    brevmottakere: queryKeys.brevmottakere(behandlingId),
    feilutbetaltValuta: queryKeys.feilutbetaltValuta(behandlingId),
    genererteBrevbegrunnelser: queryKeys.genererteBrevbegrunnelser(behandlingId, vedtaksperiodeId),
    historikkinnslag: queryKeys.historikkinnslag(behandlingId),
    korrigertEtterbetaling: queryKeys.korrigertEtterbetaling(behandlingId),
    korrigertVedtak: queryKeys.korrigertVedtak(behandlingId),
    personerMedUgyldigEtterbetalingsperiode: queryKeys.personerMedUgyldigEtterbetalingsperiode(behandlingId),
    refusjonEøs: queryKeys.refusjonEøs(behandlingId),
    sammensattKontrollsak: queryKeys.sammensattKontrollsak(behandlingId),
    simulering: queryKeys.simulering(behandlingId),
    tilbakekreving: queryKeys.tilbakekreving(behandlingId),
    totrinnskontroll: queryKeys.totrinnskontroll(behandlingId),
    vedtak: queryKeys.vedtak(behandlingId),
    vedtaksperioder: queryKeys.vedtaksperioder(behandlingId),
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
        queryClient = new QueryClient();
    });

    test.each(Object.entries(fagsaknøkler))('skal invalidere %s når fagsaken invalideres', async (_, nøkkel) => {
        leggTilQueries(queryKeys.fagsak(FAGSAK_ID), nøkkel);

        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });

        expect(erInvalidert(nøkkel)).toBe(true);
    });

    test.each(Object.entries(behandlingsnøkler))(
        'skal invalidere %s når behandlingen invalideres',
        async (_, nøkkel) => {
            leggTilQueries(queryKeys.behandling(behandlingId), nøkkel);

            await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(behandlingId) });

            expect(erInvalidert(nøkkel)).toBe(true);
        }
    );

    test('skal invalidere genererte brevbegrunnelser for alle vedtaksperioder når vedtaksperiodene invalideres', async () => {
        const brevbegrunnelser = queryKeys.genererteBrevbegrunnelser(behandlingId, vedtaksperiodeId);
        const andreBrevbegrunnelser = queryKeys.genererteBrevbegrunnelser(behandlingId, annenVedtaksperiodeId);
        leggTilQueries(
            queryKeys.behandling(behandlingId),
            queryKeys.vedtaksperioder(behandlingId),
            brevbegrunnelser,
            andreBrevbegrunnelser
        );

        await queryClient.invalidateQueries({ queryKey: queryKeys.vedtaksperioder(behandlingId) });

        expect(erInvalidert(brevbegrunnelser)).toBe(true);
        expect(erInvalidert(andreBrevbegrunnelser)).toBe(true);
        expect(erInvalidert(queryKeys.behandling(behandlingId))).toBe(false);
    });

    test('skal kun invalidere genererte brevbegrunnelser for én vedtaksperiode', async () => {
        const brevbegrunnelser = queryKeys.genererteBrevbegrunnelser(behandlingId, vedtaksperiodeId);
        const andreBrevbegrunnelser = queryKeys.genererteBrevbegrunnelser(behandlingId, annenVedtaksperiodeId);
        leggTilQueries(
            queryKeys.behandling(behandlingId),
            queryKeys.vedtaksperioder(behandlingId),
            brevbegrunnelser,
            andreBrevbegrunnelser
        );

        await queryClient.invalidateQueries({ queryKey: brevbegrunnelser });

        expect(erInvalidert(brevbegrunnelser)).toBe(true);
        expect(erInvalidert(andreBrevbegrunnelser)).toBe(false);
        expect(erInvalidert(queryKeys.vedtaksperioder(behandlingId))).toBe(false);
        expect(erInvalidert(queryKeys.behandling(behandlingId))).toBe(false);
    });

    test('skal ikke invalidere forelder når en underliggende nøkkel invalideres', async () => {
        leggTilQueries(queryKeys.fagsak(FAGSAK_ID), queryKeys.behandling(behandlingId));

        await queryClient.invalidateQueries({ queryKey: fagsaknøkler.klagebehandlinger });
        await queryClient.invalidateQueries({ queryKey: behandlingsnøkler.simulering });

        expect(erInvalidert(queryKeys.fagsak(FAGSAK_ID))).toBe(false);
        expect(erInvalidert(queryKeys.behandling(behandlingId))).toBe(false);
    });

    test('skal ikke invalidere nøkler for andre personer, fagsaker eller behandlinger', async () => {
        const annenPerson = queryKeys.person(annenIdent);
        const annenFagsaksKlagebehandlinger = queryKeys.klagebehandlinger(ANNEN_FAGSAK_ID);
        const annenBehandlingsSimulering = queryKeys.simulering(annenBehandlingId);
        leggTilQueries(annenPerson, annenFagsaksKlagebehandlinger, annenBehandlingsSimulering);

        await queryClient.invalidateQueries({ queryKey: queryKeys.person(ident) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(behandlingId) });

        expect(erInvalidert(annenPerson)).toBe(false);
        expect(erInvalidert(annenFagsaksKlagebehandlinger)).toBe(false);
        expect(erInvalidert(annenBehandlingsSimulering)).toBe(false);
    });

    test('skal ikke invalidere frittstående nøkler når person, fagsak eller behandling invalideres', async () => {
        leggTilQueries(...Object.values(frittståendeNøkler));

        await queryClient.invalidateQueries({ queryKey: queryKeys.person(ident) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.fagsak(FAGSAK_ID) });
        await queryClient.invalidateQueries({ queryKey: queryKeys.behandling(behandlingId) });

        for (const nøkkel of Object.values(frittståendeNøkler)) {
            expect(erInvalidert(nøkkel)).toBe(false);
        }
    });

    test('skal gi samme behandlingsnøkkel for behandling som for behandlingId', () => {
        expect(queryKeys.behandling(lagBehandling({ behandlingId }))).toEqual(queryKeys.behandling(behandlingId));
    });

    test('skal ha unike nøkler', () => {
        const alleNøkler = [
            queryKeys.person(ident),
            queryKeys.fagsak(FAGSAK_ID),
            queryKeys.behandling(behandlingId),
            ...Object.values(fagsaknøkler),
            ...Object.values(behandlingsnøkler),
            ...Object.values(frittståendeNøkler),
        ].map(nøkkel => JSON.stringify(nøkkel));

        expect(new Set(alleNøkler).size).toBe(alleNøkler.length);
    });

    test('skal teste alle nøkler i queryKeys', () => {
        const testedeNøkler = [
            'person',
            'fagsak',
            'behandling',
            ...Object.keys(fagsaknøkler),
            ...Object.keys(behandlingsnøkler),
            ...Object.keys(frittståendeNøkler),
        ];

        expect(testedeNøkler.sort()).toEqual(Object.keys(queryKeys).sort());
    });
});
