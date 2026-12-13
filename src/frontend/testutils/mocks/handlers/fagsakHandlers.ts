import { byggSuksessRessurs } from '@navikt/familie-typer';
import { HttpResponse, http } from 'msw';

import { lagVisningBehandling } from '../../testdata/behandlingTestdata';
import { lagFagsak } from '../../testdata/fagsakTestdata';

export const fagsakHandlers = [
    http.post<never, { ident: string }>('/familie-ks-sak/api/fagsaker/hent-fagsak-paa-person', async ({ request }) => {
        const payload = await request.json();
        const fagsak = lagFagsak({
            søkerFødselsnummer: payload.ident,
            behandlinger: [lagVisningBehandling()],
        });
        return HttpResponse.json(byggSuksessRessurs([fagsak]));
    }),
];
