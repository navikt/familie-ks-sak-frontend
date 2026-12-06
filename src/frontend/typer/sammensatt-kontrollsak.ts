import type { BehandlingId } from './behandling';

export interface SammensattKontrollsakDto {
    id: number;
    behandlingId: BehandlingId;
    fritekst: string;
}

export interface OpprettSammensattKontrollsakDto {
    behandlingId: BehandlingId;
    fritekst: string;
}

export interface OppdaterSammensattKontrollsakDto {
    id: number;
    fritekst: string;
}

export interface SlettSammensattKontrollsakDto {
    id: number;
}
