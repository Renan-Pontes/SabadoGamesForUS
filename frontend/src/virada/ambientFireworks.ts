import { startRandomScares } from '../halloween/fx/randomScares'
import type { RandomScareDecision, RandomScareOptions } from '../halloween/fx/randomScares'

/**
 * Fogos ao fundo, de tempos em tempos: animados no lobby (a TV está de
 * enfeite) e raros durante o jogo. Sempre atrás do conteúdo e baixinho, e
 * nunca em cima de revelação, votação, narração ou outro efeito.
 *
 * Usa o mesmo agendador das visitas (fx/randomScares.ts).
 */

export type FireworksPlace = 'lobby' | 'game' | 'landing'

export const AMBIENT_FIREWORK_TIMING: Record<FireworksPlace, { minDelayMs: number; maxDelayMs: number; warmupMs: number }> = {
  lobby: { minDelayMs: 9_000, maxDelayMs: 24_000, warmupMs: 4_000 },
  game: { minDelayMs: 70_000, maxDelayMs: 160_000, warmupMs: 40_000 },
  landing: { minDelayMs: 7_000, maxDelayMs: 18_000, warmupMs: 2_500 },
}

/** Onde estamos, pela rota (null = sem fogos ambientes: celular jogando, host...). */
export function fireworksPlace(pathname: string, tv: boolean): FireworksPlace | null {
  if (tv) return /^\/tv\//i.test(pathname) ? 'lobby' : 'game'
  return pathname === '/' ? 'landing' : null
}

/**
 * A lua do cenário fica no alto à direita, onde as telas de jogo e o lobby
 * têm nome, relógio e botões. Ali ela some; só aparece nas páginas abertas
 * (início e página não encontrada).
 */
export function showsMoon(pathname: string, tv: boolean): boolean {
  return !tv && !/^\/(tv|play|host|game|lobby|profile|dev)(\/|$)/i.test(pathname)
}

export type AmbientFireworksState = {
  /** "Visitas e fogos ao fundo" ligado no controle da TV. */
  enabled: boolean
  hidden: boolean
  suppressed: boolean
  effectShowing: boolean
  narrating: boolean
  /** Contagem ou festa da virada na tela. */
  countdown: boolean
}

export function ambientFireworksDecision(state: AmbientFireworksState): RandomScareDecision {
  if (!state.enabled) return 'skip'
  if (state.hidden || state.suppressed || state.effectShowing || state.narrating || state.countdown) return 'wait'
  return 'fire'
}

export function startAmbientFireworks(place: FireworksPlace, options: RandomScareOptions): () => void {
  return startRandomScares({ ...AMBIENT_FIREWORK_TIMING[place], retryMinMs: 4_000, retryMaxMs: 10_000, ...options })
}
