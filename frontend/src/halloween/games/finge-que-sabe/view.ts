import type { CSSProperties } from 'react'
import type { MusicTrack } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import { KIND_INFO } from './content'
import { COUNT_LEAD_MS, COUNT_MS, REVEAL_SECONDS, phaseTotalMs, type FqResult, type Phase, type State, type Verdict } from './engine'

/** Textos e contas das telas (fora dos .tsx por causa do react-refresh). */

/** Tempos do veredito na TV (ms desde o começo da fase). */
export const VERDICT_TIMING = { accused: 3200, stamp: 5200 } as const

/** Uma variação de texto pelo `flavor` do gesto. */
export function vary<T>(items: readonly T[], flavor: number, salt = 0): T {
  return items[(flavor + salt) % items.length]
}

export function namesOf(players: readonly HPlayer[], ids: readonly number[]): string {
  return listNames(ids.map((id) => nameOf(players, id)))
}

export function pointsLabel(points: number): string {
  return `${points} ${points === 1 ? 'ponto' : 'pontos'}`
}

export function stagger(index: number): CSSProperties {
  return { '--stagger-index': index } as CSSProperties
}

export function buzz(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined') navigator.vibrate?.(pattern)
  } catch {
    // Sem vibração, sem problema.
  }
}

/** Quanto da fase já passou (ms). */
export function elapsedOf(state: Pick<State, 'phase' | 'talkMs' | 'deadline'>, now: number): number {
  return state.deadline === null ? 0 : now - (state.deadline - phaseTotalMs(state))
}

// ---------------------------------------------------------------------------
// Contagem
// ---------------------------------------------------------------------------

export type Beat = 'ready' | '3' | '2' | '1' | 'go' | 'hold'

/** Quanto tempo o "JÁ!" fica gigante antes do "segura". */
export const GO_MS = 1100

export function beatAt(elapsed: number): Beat {
  if (elapsed < COUNT_LEAD_MS) return 'ready'
  if (elapsed < COUNT_LEAD_MS + 1000) return '3'
  if (elapsed < COUNT_LEAD_MS + 2000) return '2'
  if (elapsed < COUNT_MS) return '1'
  return elapsed < COUNT_MS + GO_MS ? 'go' : 'hold'
}

/** Quando cada palavra da contagem é falada (ms desde o começo da fase). */
export const countAt = (index: number) => COUNT_LEAD_MS + index * 1000

// ---------------------------------------------------------------------------
// Interrogatório
// ---------------------------------------------------------------------------

export const SPOTLIGHT_MS = 8000

/** Quem está no holofote agora e a pergunta (null enquanto a ordem aparece). */
export function spotlightAt(state: Pick<State, 'roster' | 'cleared' | 'flavor' | 'kind'>, elapsed: number): { id: number; question: string } | null {
  const suspects = state.roster.filter((id) => !state.cleared.includes(id))
  const talking = elapsed - REVEAL_SECONDS * 1000
  if (talking < 0 || !suspects.length) return null
  const turn = Math.floor(talking / SPOTLIGHT_MS)
  return { id: suspects[(state.flavor + turn) % suspects.length], question: vary(KIND_INFO[state.kind].grill, state.flavor, turn) }
}

// ---------------------------------------------------------------------------
// Desfechos
// ---------------------------------------------------------------------------

const GUILTY = ['Estava fingindo!', 'Fingimento puro!', 'Não sabia de nada!'] as const
const GUILTY_NOTES = ['Fez cara de conteúdo e quase passou.', 'Atuação digna de novela das nove.', 'Seguiu o fluxo e o fluxo entregou.'] as const
const INNOCENT = ['Sabia a ordem!', 'Era inocente!', 'Estava falando a verdade!'] as const
const INNOCENT_NOTES = ['Liberado(a)! Ninguém vota nessa pessoa de novo nesta rodada.', 'A cara era aquela mesmo. Sai da lista de suspeitos.', 'A mesa deve um pastel. Suspeita encerrada.'] as const
const TIE = ['Empatou!', 'Ninguém decidiu nada!', 'Mesa dividida!'] as const
const TIE_NOTES = ['O fingidor soltou o ar devagarinho.', 'Igual a escolher restaurante em grupo.', 'Desconfiança demais, coragem de menos.'] as const

export function verdictCopy(verdict: Verdict, flavor: number): { stamp: string; note: string; good: boolean } {
  if (verdict.accused === null) return { stamp: verdict.top.length ? vary(TIE, flavor) : 'Ninguém votou!', note: vary(TIE_NOTES, flavor), good: false }
  return verdict.guilty ? { stamp: vary(GUILTY, flavor), note: vary(GUILTY_NOTES, flavor), good: true } : { stamp: vary(INNOCENT, flavor), note: vary(INNOCENT_NOTES, flavor), good: false }
}

const CAUGHT = ['Caiu a máscara!', 'Fim do teatro!', 'A mesa farejou!'] as const
const ESCAPED = ['Enganou todo mundo!', 'Cara de pau aprovada!', 'E o troféu vai para…'] as const

const gestures = (count: number) => (count === 1 ? 'um gesto' : count === 2 ? 'dois gestos' : 'três gestos')

export function resultCopy(result: FqResult, flavor: number): { title: string; note: string; tone: 'good' | 'bad' | 'mad' } {
  if (result.mode === 'everyone') return { title: 'TODO MUNDO fingia!', note: 'Nenhum celular tinha a ordem. E mesmo assim teve gente explicando.', tone: 'mad' }
  if (result.mode === 'nobody') return { title: 'Ninguém fingia!', note: 'Todo mundo sabia a ordem. A desconfiança foi por conta da casa.', tone: 'mad' }
  if (result.caught) return { title: vary(CAUGHT, flavor), note: result.survived ? `Enganou vocês por ${gestures(result.survived)} antes de cair.` : 'Pego logo no primeiro gesto. Nem esquentou.', tone: 'good' }
  return { title: vary(ESCAPED, flavor), note: `Sobreviveu a ${gestures(result.survived)} sem saber nenhuma ordem.`, tone: 'bad' }
}

/** O que o celular de cada um diz no resultado. */
export function myOutcome(result: FqResult, id: number): { icon: string; title: string; good: boolean | null } {
  if (result.mode === 'everyone') return { icon: '🤡', title: 'Todo mundo fingia. Você não estava só!', good: null }
  if (result.mode === 'nobody') return { icon: '😇', title: 'Ninguém fingia. Foi tudo paranoia!', good: null }
  if (result.faker === id) return result.caught ? { icon: '🎭', title: 'Pegaram você no flagra!', good: false } : { icon: '🏆', title: 'Você enganou todo mundo!', good: true }
  const hits = result.hits[String(id)] ?? 0
  if (hits > 0) return { icon: '🎯', title: 'Você farejou o fingidor!', good: true }
  return result.caught ? { icon: '🥂', title: 'A mesa pegou o fingidor!', good: true } : { icon: '🫠', title: 'O fingidor enganou você.', good: false }
}

/** Trilha por fase: contagem no gesto e no voto, festa no fim. */
export function trackFor(phase: Phase, over: boolean): MusicTrack {
  if (over) return 'festa'
  return phase === 'gesture' || phase === 'vote' || phase === 'verdict' ? 'contagem' : 'virada'
}

/** Sustinho só enquanto a sala lê: no resto a TV precisa ser olhada. */
export function holdsScares(phase: Phase, over: boolean): boolean {
  return over || phase !== 'order'
}
