import type { MusicTrack } from '../../audio'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HInput, HPlayer } from '../../engine/types'
import type { Clue } from './clues'
import { CLUE_STORIES, LETTER_STORY } from './content'
import { lineOf, type Phase, type Role, type State } from './engine'

/** Pecinhas que a TV e o celular da "Cidade Dorme" usam em comum. */

export function buzz(pattern: number | number[] = 35): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern)
  } catch {
    // Sem vibração (iPhone, computador): tudo bem.
  }
}

const ANSWER_PHASES: readonly Phase[] = ['roles', 'night', 'day', 'vote', 'runoff']

/** Folga escondida no relógio das fases de resposta. */
export function graceFor(state: State): number {
  return !state.over && ANSWER_PHASES.includes(state.phase) ? GRACE_MS : 0
}

export function phaseLabel(state: State): string {
  if (state.over) return 'Fim de festa'
  switch (state.phase) {
    case 'roles':
      return 'Chegando na festa'
    case 'night':
      return 'Apagão'
    case 'morning':
      return 'A luz voltou'
    case 'clue':
      return 'Pista'
    case 'day':
      return 'Conversa'
    case 'vote':
      return 'Votação'
    case 'runoff':
      return 'Desempate'
    default:
      return 'Resultado'
  }
}

export function musicFor(phase: Phase): MusicTrack {
  return phase === 'night' || phase === 'vote' || phase === 'runoff' || phase === 'verdict' ? 'contagem' : 'virada'
}

/** Que horas são quando a rodada começa (a meia-noite é a hora 24). */
export function hourOf(state: Pick<State, 'totalRounds'>, round: number): number {
  return 24 - state.totalRounds + round - 1
}

const PHASE_MINUTES: Partial<Record<Phase, [from: number, to: number]>> = {
  night: [0, 10],
  morning: [10, 12],
  clue: [12, 15],
  day: [15, 45],
  vote: [45, 53],
  runoff: [53, 56],
  verdict: [56, 59],
}

/**
 * O relógio da festa, em minutos até a meia-noite. Anda dentro da fase: na
 * conversa, dá para ver a hora passando.
 */
export function minutesToMidnight(state: State, now: number): number {
  if (state.final?.reason === 'midnight') return 0
  const start = (24 - hourOf(state, state.round)) * 60
  if (state.phase === 'roles') return start + 5
  if (state.over) return Math.max(1, start - 59)
  const [from, to] = PHASE_MINUTES[state.phase] ?? [59, 59]
  const length = (state.deadline ?? now) - state.since
  const progress = length > 0 ? Math.min(1, Math.max(0, (now - state.since) / length)) : 1
  return Math.ceil(start - from - (to - from) * progress)
}

/** "22:37" (meia-noite = "00:00"). */
export function clockText(toMidnight: number): string {
  const minutes = (24 * 60 - toMidnight) % (24 * 60)
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function namesOf(players: readonly HPlayer[], ids: readonly number[]): string {
  return listNames(ids.map((id) => nameOf(players, id)))
}

/** "2 votos", "1 voto", "½ voto", "2½ votos" (a partir de metades). */
export function votesText(halves: number): string {
  const whole = Math.floor(halves / 2)
  const number = `${whole || !(halves % 2) ? whole : ''}${halves % 2 ? '½' : ''}`
  return `${number} ${halves > 2 ? 'votos' : 'voto'}`
}

/** Ícone e historinha da pista. */
export function clueStory(clue: Clue): { icon: string; title: string } {
  return clue.letter ? { icon: LETTER_STORY.icon, title: `${LETTER_STORY.title}: só dá para ler “${clue.letter}”` } : lineOf(CLUE_STORIES[clue.kind], clue.flavor)
}

/** A regra da pista, em poucas palavras (os nomes ficam ao lado). */
export function clueRule(clue: Clue, players: readonly HPlayer[]): string {
  switch (clue.kind) {
    case 'group':
      return 'Tem pelo menos 1 penetra aqui'
    case 'pair':
      return 'Um é penetra, o outro não'
    case 'same':
      return 'Os dois são do mesmo time'
    case 'clean':
      return clue.ids.length === 1 ? 'Não é penetra' : 'Nenhum destes é penetra'
    case 'votes': {
      const who = `Votaram em ${nameOf(players, clue.target)}`
      return clue.count === 0 ? `${who}: nenhum é penetra` : `${who}: ${clue.count === 1 ? '1 é penetra' : `${clue.count} são penetras`}`
    }
  }
}

/**
 * O "⏹ Encerrar" do host põe `over` sem passar pelo motor: a TV não sabe
 * quem era quem. Aí cada celular conta o próprio papel no slot 'reveal' (só a
 * TV recebe) e ela revela. Antes do fim, nada disso é lido.
 */
export const REVEAL_SLOT = 'reveal'
const ROLES: readonly string[] = ['crasher', 'gossip', 'coffee', 'guest'] satisfies Role[]

export function revealedRoles(state: State, slots: Record<string, Record<number, HInput | undefined>>): Record<string, Role> {
  if (!state.over) return {}
  if (state.final) return state.final.roles
  const told: Record<string, Role> = {}
  for (const id of state.roster) {
    const role = slots[REVEAL_SLOT]?.[id]?.role
    if (typeof role === 'string' && ROLES.includes(role)) told[String(id)] = role as Role
  }
  return told
}
