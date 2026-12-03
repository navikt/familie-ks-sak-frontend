import { type IRestVilkårResultat, type IVilkårResultat, Resultat, VilkårType } from '@typer/vilkår';
import { nyIsoDatoPeriode } from '@utils/dato';

import { BEHANDLING_ID } from './behandlingTestdata';
export function lagVilkårResultat(vilkårResultat: Partial<IRestVilkårResultat>): IRestVilkårResultat {
    return {
        begrunnelse: 'begrunnelse',
        behandlingId: BEHANDLING_ID,
        endretAv: '',
        endretTidspunkt: '',
        erAutomatiskVurdert: false,
        erVurdert: false,
        id: 1,
        periodeFom: undefined,
        periodeTom: undefined,
        resultat: Resultat.IKKE_VURDERT,
        erEksplisittAvslagPåSøknad: undefined,
        avslagBegrunnelser: [],
        vilkårType: VilkårType.BOR_MED_SØKER,
        vurderesEtter: undefined,
        utdypendeVilkårsvurderinger: [],
        antallTimer: undefined,
        søkerHarMeldtFraOmBarnehageplass: undefined,
        ...vilkårResultat,
    };
}

export function lagVilkårResultatUi(vilkårResultat: Partial<IRestVilkårResultat> = {}): IVilkårResultat {
    const { periodeFom, periodeTom, ...rest } = lagVilkårResultat(vilkårResultat);
    return { ...rest, periode: nyIsoDatoPeriode(periodeFom, periodeTom) };
}
