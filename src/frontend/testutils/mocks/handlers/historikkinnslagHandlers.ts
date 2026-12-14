import { byggSuksessRessurs } from '@navikt/familie-typer';
import { BehandlingId } from '@typer/behandling';
import { HttpResponse, http } from 'msw';

import { lagHistorikkinnslagDto } from '../../testdata/historikkinnslagTestdata';

export const historikkinnslagHandlers = [
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/logg/:behandlingId', ({ params }) => {
        const behandlingId = BehandlingId.fra(Number(params.behandlingId));
        return HttpResponse.json(byggSuksessRessurs([lagHistorikkinnslagDto({ behandlingId })]));
    }),
];
