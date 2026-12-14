import { ainntektHandlers } from './ainntektHandlers';
import { barnehagebarnHandlers } from './barnehagebarnHandlers';
import { behandlingHandlers } from './behandlingHandlers';
import { brevmottakerHandlers } from './brevmottakerHandlers';
import { endretUtbetalingAndelHandlers } from './endretUtbetalingAndelHandlers';
import { fagsakHandlers } from './fagsakHandlers';
import { featureToggleHandlers } from './featureToggleHandlers';
import { historikkinnslagHandlers } from './historikkinnslagHandlers';
import { klageHandlers } from './klageHandlers';
import { loggHandlers } from './loggHandlers';
import { personHandlers } from './personHandlers';
import { saksbehandlerHandlers } from './saksbehandlerHandlers';
import { tilbakekrevingHandlers } from './tilbakekrevingHandlers';
import { totrinnskontrollHandlers } from './totrinnskontrollHandlers';
import { vedtakHandlers } from './vedtakHandlers';
import { versionHandlers } from './versionHandlers';

export const handlers = [
    ...behandlingHandlers,
    ...brevmottakerHandlers,
    ...klageHandlers,
    ...tilbakekrevingHandlers,
    ...featureToggleHandlers,
    ...versionHandlers,
    ...personHandlers,
    ...fagsakHandlers,
    ...ainntektHandlers,
    ...saksbehandlerHandlers,
    ...endretUtbetalingAndelHandlers,
    ...loggHandlers,
    ...barnehagebarnHandlers,
    ...totrinnskontrollHandlers,
    ...vedtakHandlers,
    ...historikkinnslagHandlers,
];
