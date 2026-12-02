import { byggSuksessRessurs } from '@navikt/familie-typer';
import { HttpResponse, http } from 'msw';

export const totrinnskontrollHandlers = [
    http.get<{ behandlingId: string }>('/familie-ks-sak/api/totrinnskontroll/behandling/:behandlingId', () => {
        return HttpResponse.json(byggSuksessRessurs(null));
    }),
];
