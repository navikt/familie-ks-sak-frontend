import { apiClient } from '@api/client/apiClient';
import { FeatureToggle, type FeatureToggles } from '@typer/featureToggles';

export async function hentFeatureToggles(): Promise<FeatureToggles> {
    return apiClient.post<FeatureToggle[], FeatureToggles>({
        url: '/familie-ks-sak/api/featuretoggles',
        data: Object.values(FeatureToggle),
    });
}
