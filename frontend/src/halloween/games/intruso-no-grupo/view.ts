import type { CSSProperties } from 'react'
import type { MusicTrack } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import { ADMIN_PROMPTS, GROUPS, SYSTEM_LINES, type Group } from './content'
import { chatMs, chatPace, type InResult, type Message, type Phase, type State, type Verdict } from './engine'

/** Textos e contas das telas (fora dos .tsx por causa do react-refresh). */

/** Tempos do veredito na TV (ms desde o começo da fase). */
export const VERDICT_TIMING = { bars: 3600, removal: 6200 } as const

export const groupOf = (state: Pick<State, 'group'>): Group => GROUPS[state.group] ?? GROUPS[0]

/** Uma variação de texto pelo `flavor` da rodada. */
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

// ---------------------------------------------------------------------------
// A conversa pipocando
// ---------------------------------------------------------------------------

export type FeedItem =
  | { type: 'message'; key: string; message: Message; index: number }
  | { type: 'system'; key: string; text: string }
  | { type: 'typing'; key: string; by: number }

/** A cada quantas mensagens passa um aviso da família. */
const SYSTEM_EVERY = 4

/**
 * O que a TV mostra na conversa neste instante: as mensagens da leva entram
 * uma a uma (`elapsed` em ms desde o começo da fase), com "digitando…" antes
 * e um aviso cinza de vez em quando.
 */
export function feedAt(state: Pick<State, 'messages' | 'wave' | 'roster' | 'flavor'>, elapsed: number): { items: FeedItem[]; shown: number } {
  const { lead, step } = chatPace(state.roster.length)
  const items: FeedItem[] = []
  const wave = state.messages.filter((m) => m.wave === state.wave)
  const shown = Math.max(0, Math.min(wave.length, Math.floor((elapsed - lead) / step) + 1))
  let counter = 0
  for (const message of state.messages) {
    if (message.wave === state.wave) continue
    items.push({ type: 'message', key: `${message.wave}-${message.by}`, message, index: state.roster.indexOf(message.by) })
  }
  for (const message of wave.slice(0, shown)) {
    items.push({ type: 'message', key: `${message.wave}-${message.by}`, message, index: state.roster.indexOf(message.by) })
    counter += 1
    if (counter % SYSTEM_EVERY === 2 && counter < wave.length) {
      items.push({ type: 'system', key: `s-${state.wave}-${counter}`, text: vary(SYSTEM_LINES, state.flavor, counter * 3 + state.wave * 7) })
    }
  }
  const next = wave[shown]
  if (next && next.text !== null && elapsed >= lead + step * shown - step * 0.6) items.push({ type: 'typing', key: 'typing', by: next.by })
  return { items, shown }
}

export function chatElapsed(state: Pick<State, 'deadline' | 'roster'>, now: number): number {
  return now - ((state.deadline ?? now) - chatMs(state.roster.length))
}

/** Mensagem que o admin puxa para o meio do papo, trocando a cada 8 s. */
export const SPOTLIGHT_MS = 8000
export function spotlightAt(state: Pick<State, 'messages' | 'flavor'>, elapsed: number): { message: Message; prompt: string } | null {
  const spoken = state.messages.filter((m) => m.text !== null)
  if (!spoken.length) return null
  const turn = Math.max(0, Math.floor(elapsed / SPOTLIGHT_MS))
  // Passo primo com a maioria dos tamanhos: roda pela mesa sem ordem óbvia.
  const message = spoken[(state.flavor + turn * 7) % spoken.length]
  return { message, prompt: vary(ADMIN_PROMPTS, state.flavor, turn * 3) }
}

/** "Ana e Beto estão digitando…" */
export function typingLine(players: readonly HPlayer[], ids: readonly number[]): string {
  if (!ids.length) return 'todo mundo já mandou ✓✓'
  if (ids.length === 1) return `${nameOf(players, ids[0])} está digitando…`
  if (ids.length <= 3) return `${namesOf(players, ids)} estão digitando…`
  return `${nameOf(players, ids[0])}, ${nameOf(players, ids[1])} e mais ${ids.length - 2} estão digitando…`
}

export function wallColumns(count: number): number {
  if (count <= 4) return 2
  if (count <= 6) return 3
  if (count === 9) return 3
  if (count <= 12) return 4
  return 5
}

// ---------------------------------------------------------------------------
// Desfechos
// ---------------------------------------------------------------------------

const TIE_TITLES = ['Empatou! Ninguém sai', 'Enquete inconclusiva', 'O grupo não decidiu nada'] as const
const GUILTY_STAMPS = ['Era intruso!', 'Intruso confirmado!', 'Pego no flagra!'] as const
const INNOCENT_STAMPS = ['Era inocente!', 'Removeram gente boa!', 'Não era intruso!'] as const
const GUILTY_NOTES = ['Entrou pelo link do grupo e foi ficando.', 'Só estava aqui pelo churrasco.', 'Concordava com tudo e não sabia de nada.'] as const
const INNOCENT_NOTES = ['O grupo deve um pedido de desculpas e um pudim.', 'Vai criar outro grupo só pra falar mal deste.', 'Sabia o assunto e saiu assim mesmo. Triste.'] as const
const TIE_NOTES = ['O intruso mandou um “kkkk” de alívio.', 'Igual a marcar churrasco: ninguém fecha nada.', 'A tia sugeriu votar de novo. Ninguém leu.'] as const

export function verdictCopy(verdict: Verdict, flavor: number): { stamp: string; note: string; good: boolean } {
  if (verdict.removed === null) return { stamp: verdict.top.length ? vary(TIE_TITLES, flavor) : 'Ninguém votou!', note: vary(TIE_NOTES, flavor), good: false }
  return verdict.guilty
    ? { stamp: vary(GUILTY_STAMPS, flavor), note: vary(GUILTY_NOTES, flavor), good: true }
    : { stamp: vary(INNOCENT_STAMPS, flavor), note: vary(INNOCENT_NOTES, flavor), good: false }
}

const CAUGHT_TITLES = ['Grupo limpo!', 'A mesa venceu!', 'Intruso bloqueado!'] as const
const ESCAPED_TITLES = ['O intruso ficou!', 'Enganou o grupo todo!', 'Segue firme no grupo!'] as const
const STOLE_TITLES = ['Roubou os pontos!', 'Saiu por cima!', 'Adivinhou na saída!'] as const

export function resultCopy(result: InResult, flavor: number): { title: string; note: string; tone: 'good' | 'bad' | 'mad' } {
  if (result.kind === 'everyone') return { title: 'TODO MUNDO era intruso!', note: 'Ninguém sabia o assunto e a conversa fluiu. Igual reunião.', tone: 'mad' }
  if (result.kind === 'nobody') {
    return {
      title: 'Não tinha intruso!',
      note: result.removed === null ? 'E ninguém foi removido: um ponto de paz pra cada um.' : 'Brigaram de graça. Quem foi removido leva dois pontos de consolo.',
      tone: 'mad',
    }
  }
  const two = result.kind === 'two' ? 'Eram DOIS intrusos! ' : ''
  if (result.stole) return { title: vary(STOLE_TITLES, flavor), note: `${two}Foi removido, mas adivinhou o assunto.`, tone: 'bad' }
  if (result.caught) return { title: vary(CAUGHT_TITLES, flavor), note: `${two}${result.guess ? `O intruso chutou “${result.guess}” e errou.` : 'O intruso nem chutou o assunto.'}`, tone: 'good' }
  return { title: vary(ESCAPED_TITLES, flavor), note: `${two}Ninguém desconfiou o suficiente.`, tone: 'bad' }
}

/** O que o celular de cada um diz no resultado. */
export function myOutcome(result: InResult, id: number): { icon: string; title: string; good: boolean | null } {
  const gain = result.gains[String(id)] ?? 0
  const intruder = result.intruders.includes(id)
  if (result.kind === 'everyone') return { icon: '🤡', title: 'Todo mundo era intruso. Inclusive você!', good: null }
  if (result.kind === 'nobody') return { icon: '😇', title: result.removed === id ? 'Removido à toa. Toma um consolo!' : 'Não tinha intruso nenhum!', good: null }
  if (intruder) {
    if (result.removed !== id) return { icon: '😎', title: 'Você escapou! Segue no grupo.', good: true }
    return result.stole ? { icon: '🦝', title: 'Pego, mas roubou os pontos!', good: true } : { icon: '🚫', title: 'Você foi removido do grupo.', good: false }
  }
  if (result.sharp.includes(id)) return { icon: '🎯', title: gain > 0 ? 'Você farejou o intruso!' : 'Você votou certo, mas o grupo não.', good: gain > 0 }
  if (gain > 0) return { icon: '🥂', title: 'A mesa pegou o intruso!', good: true }
  return { icon: '🫠', title: result.stole ? 'O intruso roubou os pontos.' : 'O intruso enganou vocês.', good: false }
}

/** Trilha por fase: tensão na enquete, festa no resto. */
export function trackFor(phase: Phase, over: boolean): MusicTrack {
  if (over) return 'festa'
  return phase === 'vote' || phase === 'verdict' || phase === 'guess' ? 'contagem' : 'virada'
}

export function holdsScares(phase: Phase, over: boolean): boolean {
  return over || phase === 'chat' || phase === 'vote' || phase === 'verdict' || phase === 'result'
}
