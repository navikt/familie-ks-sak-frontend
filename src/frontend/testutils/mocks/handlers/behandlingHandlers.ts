import { byggSuksessRessurs } from '@navikt/familie-typer';
import { BehandlingId } from '@typer/behandling';
import { HttpResponse, http } from 'msw';

import { BehandlingTestdata } from '../../testdata/behandlingTestdata';

export const behandlingHandlers = [
    http.get<{ fagsakId: string }>('/familie-ks-sak/api/behandlinger/fagsak/:fagsakId', () => {
        return HttpResponse.json(byggSuksessRessurs([BehandlingTestdata.lagVisningBehandling()]));
    }),
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/behandlinger/:behandlingId', ({ request }) => {
        const url = new URL(request.url);
        const behandlingId = BehandlingId.fra(Number(url.searchParams.get('behandlingId') ?? '1'));
        return HttpResponse.json(byggSuksessRessurs([BehandlingTestdata.lagBehandling({ behandlingId })]));
    }),
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/korrigertetterbetaling/behandling/:behandlingId', () => {
        return HttpResponse.json(byggSuksessRessurs(null));
    }),
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/korrigertvedtak/behandling/:behandlingId', () => {
        return HttpResponse.json(byggSuksessRessurs(null));
    }),
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/behandlinger/:behandlingId/utbetalingsperioder', () => {
        return HttpResponse.json(byggSuksessRessurs([]));
    }),
];
