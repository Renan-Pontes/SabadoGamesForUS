import { whiteText, type PackId } from './cards'
import {
  EMPTY_SECONDS,
  OPENING_SECONDS,
  PICK_SECONDS,
  READ_SECONDS,
  RESULT_SECONDS,
  SCORES_SECONDS,
  VOTE_SECONDS,
  revealSeconds,
  type Combo,
  type FsqState,
} from './engine'

/** Contas e textos das telas (regra é do motor). */

/** Os textos de uma combinação, na ordem das lacunas. */
export function comboTexts(combo: Combo | undefined): string[] {
  return (combo?.c ?? []).map((id, index) => whiteText(id, combo?.w?.[index]))
}

/**
 * Tamanho da letra para o texto encher uma carta de `w` × `h` (qualquer
 * unidade, a mesma da resposta), sem passar de `max`.
 */
export function fitFont(length: number, w: number, h: number, max: number): number {
  const size = Math.sqrt((0.92 * w * h) / Math.max(8, length))
  return Math.round(Math.min(max, size) * 100) / 100
}

export function phaseTotalMs(state: FsqState): number {
  const seconds: Record<FsqState['phase'], number> = {
    opening: OPENING_SECONDS,
    play: state.playSeconds,
    reveal: revealSeconds(state.count),
    read: READ_SECONDS,
    pick: PICK_SECONDS,
    vote: VOTE_SECONDS,
    result: state.result?.how === 'none' ? EMPTY_SECONDS : RESULT_SECONDS,
    scores: SCORES_SECONDS,
    final: 1,
  }
  return seconds[state.phase] * 1000
}

/** Fases em que o relógio esconde a folga de 2 s. */
export const isAnswering = (state: FsqState) => state.phase === 'play' || state.phase === 'vote' || state.phase === 'read' || state.phase === 'pick'

/** Colunas da mesa de votação na TV. */
export function voteColumns(count: number): number {
  if (count <= 4) return Math.max(2, count)
  if (count <= 6) return 3
  if (count <= 12) return 4
  return 5
}

export function scoreColumns(count: number): number {
  return count > 10 ? 3 : count > 5 ? 2 : 1
}

export const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export function roundLabel(state: Pick<FsqState, 'round' | 'totalRounds' | 'goal'>): string {
  return state.goal === null ? `Rodada ${state.round}/${state.totalRounds}` : `Rodada ${state.round} · até ${plural(state.goal, 'ponto', 'pontos')}`
}

export const extraPacks = (packs: readonly PackId[]) => packs.filter((pack) => pack !== 'basico')
