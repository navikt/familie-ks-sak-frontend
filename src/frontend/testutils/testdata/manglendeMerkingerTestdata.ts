import type { ManglendeMerkinger, ManglendeSvalbardmerking } from '@typer/ManglendeSvalbardmerking';

export function lagManglendeSvalbardmerking(
    manglendeSvalbardmerking?: Partial<ManglendeSvalbardmerking>
): ManglendeSvalbardmerking {
    return {
        ident: '12345678910',
        manglendeSvalbardmerkingPerioder: [{ fom: '2025-10-01', tom: '2025-12-31' }],
        ...manglendeSvalbardmerking,
    };
}

export function lagManglendeMerkinger(manglendeMerkinger?: Partial<ManglendeMerkinger>): ManglendeMerkinger {
    return {
        manglendeSvalbardmerking: [],
        ...manglendeMerkinger,
    };
}

export * as ManglendeMerkingerTestdata from './manglendeMerkingerTestdata';
