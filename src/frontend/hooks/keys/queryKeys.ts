import type { BarnehagebarnRequestParams } from '@typer/barnehagebarn';
import type { BehandlingId, IBehandling } from '@typer/behandling';
import type { FagsakId } from '@typer/fagsak';

function personQueryKey(ident: string | undefined) {
    return ['person', ident] as const;
}

function fagsakQueryKey(fagsakId: FagsakId | undefined) {
    return ['fagsak', fagsakId] as const;
}

function behandlingQueryKey(behandlingEllerId: IBehandling | BehandlingId | undefined) {
    const behandlingId = typeof behandlingEllerId === 'object' ? behandlingEllerId.behandlingId : behandlingEllerId;
    return ['behandling', behandlingId] as const;
}

function vedtaksperioderQueryKey(behandlingId: BehandlingId) {
    return [...behandlingQueryKey(behandlingId), 'vedtaksperioder'] as const;
}

export const queryKeys = {
    // Frittstående
    alleBegrunnelser: () => {
        return ['alle-begrunnelser'] as const;
    },
    endretUtbetalingBegrunnelser: () => {
        return ['endret-utbetaling-begrunnelser'] as const;
    },
    bydeler: () => {
        return ['bydeler'] as const;
    },
    barnehagebarn: (barnehagebarnRequestParams: BarnehagebarnRequestParams) => {
        return ['barnehagebarn', barnehagebarnRequestParams] as const;
    },
    featureToggles: () => {
        return ['feature-toggles'] as const;
    },
    saksbehandler: () => {
        return ['saksbehandler'] as const;
    },
    versjonsinfoFrontend: () => {
        return ['versjonsinfo', 'frontend'] as const;
    },
    versjonsinfoBackend: () => {
        return ['versjonsinfo', 'backend'] as const;
    },

    // Person
    person: personQueryKey,
    personEnkel: (ident: string) => {
        return ['person-enkel', ident] as const;
    },

    // Fagsak
    fagsak: fagsakQueryKey,
    kontantstøttebehandlinger: (fagsakId: FagsakId) => {
        return [...fagsakQueryKey(fagsakId), 'kontantstottebehandlinger'] as const;
    },
    harÅpenTilbakekreving: (fagsakId: FagsakId) => {
        return [...fagsakQueryKey(fagsakId), 'har-apen-tilbakekreving'] as const;
    },
    klagebehandlinger: (fagsakId: FagsakId) => {
        return [...fagsakQueryKey(fagsakId), 'klagebehandlinger'] as const;
    },
    tilbakekrevingsbehandlinger: (fagsakId: FagsakId) => {
        return [...fagsakQueryKey(fagsakId), 'tilbakekrevingsbehandlinger'] as const;
    },

    // Behandling
    behandling: behandlingQueryKey,
    brevmottakere: (behandlingEllerId: IBehandling | BehandlingId) => {
        return [...behandlingQueryKey(behandlingEllerId), 'brevmottakere'] as const;
    },
    endretUtbetalingAndeler: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'endret-utbetaling-andeler'] as const;
    },
    feilutbetaltValuta: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'feilutbetalt-valuta'] as const;
    },
    historikkinnslag: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'historikkinnslag'] as const;
    },
    korrigertEtterbetaling: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'korrigert-etterbetaling'] as const;
    },
    korrigertVedtak: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'korrigert-vedtak'] as const;
    },
    manglendeMerkinger: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'manglende-merkinger'] as const;
    },
    personerMedUgyldigEtterbetalingsperiode: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'personer-med-ugyldig-etterbetalingsperiode'] as const;
    },
    refusjonEøs: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'refusjon-eos'] as const;
    },
    sammensattKontrollsak: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'sammensatt-kontrollsak'] as const;
    },
    simulering: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'simulering'] as const;
    },
    tilbakekreving: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'tilbakekreving'] as const;
    },
    totrinnskontroll: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'totrinnskontroll'] as const;
    },
    utbetalingsperioder: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'utbetalingsperioder'] as const;
    },
    vedtak: (behandlingId: BehandlingId) => {
        return [...behandlingQueryKey(behandlingId), 'vedtak'] as const;
    },

    // Vedtaksperioder
    vedtaksperioder: vedtaksperioderQueryKey,
    genererteBrevbegrunnelser: (behandlingId: BehandlingId, vedtaksperiodeId: number) => {
        return [...vedtaksperioderQueryKey(behandlingId), vedtaksperiodeId, 'genererte-brevbegrunnelser'] as const;
    },
};
