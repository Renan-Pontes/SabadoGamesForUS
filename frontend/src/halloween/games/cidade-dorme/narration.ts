import { clueOf, lineOf, type State } from './engine'
import { VOICE } from './voice'

/**
 * O roteiro da TV: a fala e o efeito de cada momento da partida. Puro (sem
 * som nem React) — a TV só executa, e os testes conferem.
 */

/** Efeito de entrada de cada momento (a TV traduz em playSfx e fogos). */
export type Stinger =
  | 'roles'
  | 'dark'
  | 'slept'
  | 'awake'
  | 'clue'
  | 'day'
  | 'vote'
  | 'runoff'
  | 'caught'
  | 'innocent'
  | 'nobody'
  | 'party'
  | 'crashers'
  /** Penetras venceram porque a votação expulsou um inocente. */
  | 'handed'
  | 'stopped'

export type TvCue = {
  /** Rodada + fase: mudou, toca de novo. */
  moment: string
  stinger: Stinger
  speech: string
  /** Quando falar, em ms depois da entrada. */
  speechDelayMs: number
}

/** O rufar do veredito, antes de o resultado aparecer (TV e celular juntos). */
export const SUSPENSE_MS = 2400

export function tvCue(state: State): TvCue {
  const phase = state.over ? 'end' : state.phase
  const cue = (stinger: Stinger, speech: string, speechDelayMs: number): TvCue => ({
    moment: `${state.round}-${phase}`,
    stinger,
    speech,
    speechDelayMs,
  })
  const turn = state.round - 1
  switch (phase) {
    case 'roles':
      return cue('roles', VOICE.roles[0], 900)
    case 'night':
      return cue(
        'dark',
        state.round === 1 ? VOICE.firstNight[0] : state.round >= state.totalRounds ? VOICE.lastNight[0] : lineOf(VOICE.night, turn),
        900,
      )
    case 'morning': {
      const kind = state.news?.kind ?? 'quiet'
      return cue(kind === 'slept' ? 'slept' : 'awake', lineOf(VOICE[kind], state.news?.flavor ?? 0), 900)
    }
    case 'clue': {
      const clue = clueOf(state)
      return cue('clue', clue ? lineOf(VOICE.clue[clue.kind], clue.flavor) : '', 700)
    }
    case 'day':
      return cue('day', lineOf(VOICE.day, turn), 500)
    case 'vote':
      return cue('vote', lineOf(VOICE.vote, turn), 500)
    case 'runoff':
      return cue('runoff', VOICE.runoff[0], 400)
    case 'verdict': {
      const verdict = state.verdict
      if (!verdict || verdict.out === null) return cue('nobody', VOICE.nobody[0], 600)
      return verdict.role === 'crasher'
        ? cue('caught', lineOf(VOICE.caught, verdict.flavor), SUSPENSE_MS + 700)
        : cue('innocent', lineOf(VOICE.innocent, verdict.flavor), SUSPENSE_MS + 700)
    }
    default:
      if (!state.final) return cue('stopped', VOICE.stopped[0], 500)
      return cue(
        state.final.winner === 'party' ? 'party' : state.verdict && state.verdict.out !== null && state.verdict.role !== 'crasher' ? 'handed' : 'crashers',
        VOICE.end[state.final.reason],
        900,
      )
  }
}
