import {
  addScores,
  answerDeadline,
  deadlineIn,
  emptyScores,
  inputFor,
  onlineRoster,
  pick,
  readOption,
  sample,
  shuffle,
  tally,
  timeUp,
  topIds,
  withActed,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { QUESTIONS, type Kind, type Level } from './content'

/**
 * 👉 Quem É Mais Provável? — a última assembleia do condomínio.
 *
 *   intro (só na 1ª e nas especiais) ─► vote ─► reveal ─► [scores] ─► …  ─► final
 *
 * Todo mundo aponta alguém ao mesmo tempo; o mais apontado leva o troféu.
 * Votar com a maioria vale 1; quem apontou para si e foi o escolhido ganha
 * mais 2. A última rodada vale o dobro.
 */

export const INTRO_SECONDS = 7
export const VOTE_SECONDS = 25
/** Todo mundo votou: a urna ainda fica aberta um instante, para quem quer trocar. */
export const CLOSING_MS = 3000
export const SCORES_SECONDS = 8
/** Quanto tempo o resultado fica na tela depois da chinelada. */
export const HOLD_MS = 8500
export const ROUND_CHOICES = [6, 10, 14] as const
export const LEVELS = ['leve', 'misto', 'semfiltro'] as const
/** Acima disto, empate não cabe no pódio: a síndica sorteia. */
export const MAX_SHARED = 3
export const BOLD_BONUS = 2

export type Reveal = {
  /** Quem apontou quem (público depois da votação). */
  votes: Record<string, number>
  /** Quem levou o troféu (vazio = pauta arquivada). */
  chosen: number[]
  /** Votos de cada escolhido. */
  top: number
  /** Por que ninguém levou: sem voto nenhum, ou cada um apontou para um lado. */
  shelved: 'vazia' | 'dividida' | null
  /** Empate grande demais: a síndica sorteou. */
  drawn: boolean
  /** Apontou para si e foi o escolhido. */
  bold: number[]
  gains: Record<string, number>
  /** A ordem em que os aviõezinhos saem (o suspense fica para o fim). */
  order: number[]
  /** Quando a chinelada revela o resultado (ms do servidor): o celular espera. */
  slamAt: number
}

export type Trophy = { id: number; q: number; votes: number; share: number }

export type State = BaseState & {
  phase: 'intro' | 'vote' | 'reveal' | 'scores' | 'final'
  round: number
  totalRounds: number
  kind: Kind
  plan: Kind[]
  deck: number[]
  question: { id: number; text: string; trophy: string; quip: string }
  /** Os dois nomes do duelo (vazio nas outras). */
  duel: number[]
  /** Todo mundo votou: fecha em instantes. */
  closing: boolean
  /** Voto aberto: quem está apontando quem, ao vivo. */
  live: Record<string, number> | null
  reveal: Reveal | null
  acted: number[]
  scores: Record<string, number>
  trophies: Trophy[]
  /** A pauta em que cada um chegou mais perto do troféu (para quem não levou nenhum). */
  near: Record<string, { q: number; share: number }>
  /** Votos recebidos na partida inteira. */
  received: Record<string, number>
  seed: number
}

// ---------------------------------------------------------------------------
// Tempo da revelação (a TV segue os mesmos números)
// ---------------------------------------------------------------------------

export const FLIGHT_START_MS = 1500
export const FLIGHT_MS = 850
const SUSPENSE_MS = 1700

/** Intervalo entre um aviãozinho e o outro. */
export function flightGap(count: number): number {
  return count > 10 ? 270 : count > 6 ? 360 : 480
}

/** Quando a síndica bate o chinelo, contando do começo da revelação. */
export function slamDelay(count: number): number {
  if (!count) return 1500
  return FLIGHT_START_MS + (count - 1) * flightGap(count) + FLIGHT_MS + SUSPENSE_MS
}

// ---------------------------------------------------------------------------
// Pautas
// ---------------------------------------------------------------------------

/** As rodadas especiais ficam espalhadas entre a 3ª e a penúltima. */
export function planRounds(totalRounds: number, specials: boolean, rng: () => number): Kind[] {
  const plan: Kind[] = Array.from({ length: totalRounds }, () => 'normal')
  plan[totalRounds - 1] = 'last'
  if (!specials) return plan
  const count = Math.floor(totalRounds / 3)
  const first = 2
  const span = (totalRounds - 1 - first) / count
  const kinds: Kind[] = [...shuffle<Kind>(['duel', 'least', 'open'], rng), 'duel']
  for (let i = 0; i < count; i += 1) {
    const from = first + Math.floor(i * span)
    const to = first + Math.floor((i + 1) * span)
    plan[from + Math.floor(rng() * Math.max(1, to - from))] = kinds[i]
  }
  return plan
}

const WEIGHTS: Record<(typeof LEVELS)[number], Record<Level, number>> = {
  leve: { leve: 1, acido: 0, adulto: 0 },
  misto: { leve: 0.5, acido: 0.5, adulto: 0 },
  semfiltro: { leve: 0.15, acido: 0.3, adulto: 0.55 },
}

/** Uma pergunta por rodada, sem repetir, na mistura do nível escolhido. */
export function dealQuestions(plan: readonly Kind[], level: (typeof LEVELS)[number], rng: () => number): number[] {
  const weights = WEIGHTS[level]
  const pool = (form: 'mais' | 'menos') =>
    shuffle(
      QUESTIONS.map((_, id) => id).filter((id) => QUESTIONS[id].form === form && weights[QUESTIONS[id].level] > 0),
      rng,
    )
  const pools = { mais: pool('mais'), menos: pool('menos') }
  return plan.map((kind) => {
    const list = pools[kind === 'least' ? 'menos' : 'mais']
    const roll = rng()
    const wanted: Level = roll < weights.adulto ? 'adulto' : roll < weights.adulto + weights.acido ? 'acido' : 'leve'
    const index = list.findIndex((id) => QUESTIONS[id].level === wanted)
    return list.splice(Math.max(0, index), 1)[0]
  })
}

function questionFor(id: number): State['question'] {
  const { text, trophy, quip } = QUESTIONS[id] ?? QUESTIONS[0]
  return { id, text, trophy, quip }
}

/** Duelo: puxa quem apareceu menos até agora, para o jogo não ser de uma pessoa só. */
function pickDuel(state: State, ctx: EngineCtx): number[] {
  const online = onlineRoster(ctx, state.roster)
  const pool = online.length >= 2 ? online : state.roster
  return shuffle(pool, ctx.rng)
    .sort((a, b) => (state.received[a] ?? 0) - (state.received[b] ?? 0))
    .slice(0, 2)
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

function startRound(state: State, ctx: EngineCtx, round: number): State {
  const kind = state.plan[round - 1] ?? 'normal'
  const next: State = {
    ...state,
    round,
    kind,
    question: questionFor(state.deck[round - 1] ?? 0),
    duel: kind === 'duel' ? pickDuel(state, ctx) : [],
    closing: false,
    live: null,
    reveal: null,
    acted: [],
  }
  if (round > 1 && kind === 'normal') return startVote(next, ctx.now)
  return { ...next, phase: 'intro', inputKey: `intro-${round}`, deadline: deadlineIn(ctx.now, INTRO_SECONDS) }
}

function startVote(state: State, now: number): State {
  return {
    ...state,
    phase: 'vote',
    inputKey: `vote-${state.round}`,
    deadline: answerDeadline(now, VOTE_SECONDS),
    live: state.kind === 'open' ? {} : null,
  }
}

/** Quem pode receber voto nesta rodada. */
export function candidatesOf(state: Pick<State, 'kind' | 'duel' | 'roster'>): number[] {
  return state.kind === 'duel' && state.duel.length ? state.duel : state.roster
}

/** O voto válido de cada um. */
export function collectVotes(state: State, ctx: EngineCtx): Record<string, number> {
  const candidates = candidatesOf(state)
  const votes: Record<string, number> = {}
  for (const voter of state.roster) {
    const target = inputFor(ctx, state.inputKey, voter)?.vote
    if (typeof target === 'number' && candidates.includes(target)) votes[String(voter)] = target
  }
  return votes
}

/** Um voto de cada alvo por vez: o resultado só se define nos últimos aviões. */
export function flightOrder(votes: Record<string, number>): number[] {
  const piles = tally(votes).reverse().map((entry) => [...entry.voters])
  const order: number[] = []
  while (piles.some((pile) => pile.length)) {
    for (const pile of piles) {
      const voter = pile.shift()
      if (voter !== undefined) order.push(voter)
    }
  }
  return order
}

function closeVote(state: State, ctx: EngineCtx): State {
  const votes = collectVotes(state, ctx)
  const voters = Object.keys(votes).map(Number)
  const entries = tally(votes)
  const best = entries[0]?.count ?? 0
  let chosen = topIds(entries)
  let shelved: Reveal['shelved'] = null
  let drawn = false
  if (!voters.length) shelved = 'vazia'
  else if (best === 1 && chosen.length > 1 && state.kind !== 'duel') {
    // Cada um apontou para um lado: sem maioria, sem troféu e sem ponto.
    shelved = 'dividida'
    chosen = []
  } else if (chosen.length > MAX_SHARED) {
    chosen = [pick(chosen, ctx.rng)]
    drawn = true
  }

  const near = { ...state.near }
  for (const entry of entries) {
    const share = Math.round((entry.count / voters.length) * 100)
    if (share >= (near[String(entry.id)]?.share ?? 0)) near[String(entry.id)] = { q: state.question.id, share }
  }

  const mult = state.kind === 'last' ? 2 : 1
  const gains: Record<string, number> = {}
  const bold: number[] = []
  for (const voter of voters) {
    const target = votes[String(voter)]
    if (!chosen.includes(target)) continue
    const self = target === voter
    if (self) bold.push(voter)
    gains[String(voter)] = (1 + (self ? BOLD_BONUS : 0)) * mult
  }

  const slam = slamDelay(state.kind === 'open' ? 0 : voters.length)
  return {
    ...state,
    phase: 'reveal',
    inputKey: `reveal-${state.round}`,
    deadline: ctx.now + slam + HOLD_MS,
    acted: voters,
    closing: false,
    live: null,
    reveal: {
      votes,
      chosen,
      top: chosen.length ? best : 0,
      shelved,
      drawn,
      bold,
      gains,
      order: flightOrder(votes),
      slamAt: ctx.now + slam,
    },
    scores: addScores(state.scores, gains),
    received: addScores(state.received, Object.fromEntries(entries.map((entry) => [entry.id, entry.count]))),
    near,
    trophies: [
      ...state.trophies,
      ...chosen.map((id) => ({ id, q: state.question.id, votes: best, share: Math.round((best / voters.length) * 100) })),
    ],
  }
}

function stepVote(state: State, ctx: EngineCtx): State {
  if (timeUp(state, ctx)) return closeVote(state, ctx)
  const votes = collectVotes(state, ctx)
  let next = withActed(state, state.roster.filter((id) => String(id) in votes))
  if (state.live && JSON.stringify(state.live) !== JSON.stringify(votes)) next = { ...next, live: votes }
  const online = onlineRoster(ctx, state.roster)
  if (!state.closing && online.length > 0 && online.every((id) => String(id) in votes)) {
    next = { ...next, closing: true, deadline: Math.min(state.deadline ?? Infinity, ctx.now + CLOSING_MS) }
  }
  return next
}

export const engine: HalloweenEngine<State> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const totalRounds = readOption<number>(ctx.options, 'rounds', 10, ROUND_CHOICES)
    const level = readOption<string>(ctx.options, 'level', 'misto', LEVELS) as (typeof LEVELS)[number]
    const plan = planRounds(totalRounds, readOption<boolean>(ctx.options, 'specials', true), ctx.rng)
    const deck = dealQuestions(plan, level, ctx.rng)
    const blank: State = {
      phase: 'intro',
      inputKey: '',
      deadline: null,
      roster,
      over: false,
      round: 0,
      totalRounds,
      kind: 'normal',
      plan,
      deck,
      question: questionFor(deck[0]),
      duel: [],
      closing: false,
      live: null,
      reveal: null,
      acted: [],
      scores: emptyScores(roster),
      trophies: [],
      near: {},
      received: emptyScores(roster),
      seed: Math.floor(ctx.rng() * 1000),
    }
    return startRound(blank, ctx, 1)
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'intro':
        return timeUp(state, ctx) ? startVote(state, ctx.now) : state
      case 'vote':
        return stepVote(state, ctx)
      case 'reveal':
        if (!timeUp(state, ctx)) return state
        if (state.round >= state.totalRounds) {
          return { ...state, phase: 'final', inputKey: 'final', over: true, deadline: null }
        }
        // Placar só de vez em quando: a assembleia não pode virar planilha.
        if (state.round % 3 === 0) {
          return { ...state, phase: 'scores', inputKey: `scores-${state.round}`, deadline: deadlineIn(ctx.now, SCORES_SECONDS) }
        }
        return startRound(state, ctx, state.round + 1)
      case 'scores':
        return timeUp(state, ctx) ? startRound(state, ctx, state.round + 1) : state
      default:
        return state
    }
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'vote' || !state.roster.includes(playerId)) return null
    // A mesa costuma ter um favorito por pergunta; o resto se espalha.
    const candidates = candidatesOf(state)
    const favorite = candidates[state.question.id % candidates.length]
    return { vote: ctx.rng() < 0.5 ? favorite : sample(candidates, 1, ctx.rng)[0] }
  },
}
