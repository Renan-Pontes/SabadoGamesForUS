import {
  addScores,
  answerDeadline,
  chaosRoll,
  deadlineIn,
  emptyScores,
  inputFor,
  onlineRoster,
  pick,
  randomInt,
  ranking,
  readOption,
  shuffle,
  tally,
  timeUp,
  topIds,
  withActed,
  type RankEntry,
  type TallyEntry,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { KINDS, KIND_INFO, ORDERS, type GestureKind } from './content'

/**
 * 🙋 Finge que Sabe — o impostor do corpo inteiro.
 *
 * Todos leem a mesma ordem no celular, menos o fingidor, que só sabe o tipo
 * do gesto. A TV conta "três, dois, um, já!" e a sala faz junto. Depois a TV
 * revela a ordem, a mesa interroga e vota.
 *
 *   order (14 s) ─► gesture (3, 2, 1, JÁ + segura) ─► talk (ordem na TV + papo)
 *     ─► vote (22 s) ─► verdict (8 s) ─┬─ pegaram, ou foi o 3º gesto ─► result (13 s)
 *            ▲                         └─ inocente ou empate ─► order do gesto seguinte
 *            └── acusado inocente fica liberado: ninguém vota nele de novo na rodada
 *   result ─► próxima rodada (outro fingidor) … ─► final (over)
 *
 * Os gestos vão ficando mais difíceis de fingir: primeiro mão, dedos ou
 * apontar; por último, careta ou pose.
 *
 * Rodadas malucas (opção; da 2ª em diante, cada tipo no máximo uma vez), que
 * acabam no primeiro gesto: todo mundo fingindo, ou ninguém fingindo.
 *
 * Quem finge e as ordens moram no `private` (a de cada um na sua carta; o
 * resto em `private._mesa`). A ordem vira pública no `talk`; o fingidor, só
 * quando é pego ou no `result`.
 */

export const ORDER_SECONDS = 14
/** Respiro antes do "três", para a TV e os celulares chegarem juntos. */
export const COUNT_LEAD_MS = 1600
/** Do começo da fase até o "já": o respiro e três segundos de contagem. */
export const COUNT_MS = COUNT_LEAD_MS + 3000
export const HOLD_SECONDS = 6
/** Tempo do talk em que a TV só mostra (e lê) a ordem. */
export const REVEAL_SECONDS = 5
export const VOTE_SECONDS = 22
export const VERDICT_SECONDS = 8
export const RESULT_SECONDS = 13

export const MAX_GESTURES = 3
export const ROUND_CHOICES = [3, 4, 6] as const
export const DEFAULT_ROUNDS = 4
export const TALK_CHOICES = [20, 30, 45] as const
export const DEFAULT_TALK_SECONDS = 30
export const CHAOS_CHANCE = 0.2

/** Cada voto certo no fingidor (mesmo se a mesa errar). */
export const HIT_POINTS = 1
/** Pegaram o fingidor: cada um da mesa. */
export const CATCH_POINTS = 1
/** O fingidor ganha isto por gesto sobrevivido... */
export const SURVIVE_POINTS = 1
/** ...e mais isto se terminar a rodada sem ser pego. */
export const ESCAPE_BONUS = 1
/** Rodada maluca: quem foi acusado à toa. */
export const CONSOLATION_POINTS = 2
/** Ninguém fingia e ninguém foi acusado. */
export const PEACE_POINTS = 1

export const MESA_KEY = '_mesa'

export type Phase = 'order' | 'gesture' | 'talk' | 'vote' | 'verdict' | 'result' | 'final'
export type RoundKind = 'normal' | 'everyone' | 'nobody'

/** A carta de cada um: o texto que o celular mostra. */
export type FqCard = { fake: boolean; text: string }

export type FqMesa = {
  mode: RoundKind
  /** null nas rodadas malucas. */
  faker: number | null
  /** Tipos dos (até) três gestos da rodada. */
  plan: GestureKind[]
  /** Ordem do gesto atual. */
  order: string
  /** Ordens ainda não usadas na partida, por tipo (posições em ORDERS). */
  decks: Record<GestureKind, number[]>
  /** Votos certos de cada um na rodada: segredo até o `result`. */
  hits: Record<string, number>
}

export type Verdict = {
  votes: Record<string, number>
  tally: TallyEntry[]
  top: number[]
  accused: number | null
  /** Pegaram? (na rodada de todo mundo fingindo, qualquer acusado finge) */
  guilty: boolean
}

export type Played = { kind: GestureKind; order: string; accused: number | null; guilty: boolean }

export type FqResult = {
  mode: RoundKind
  faker: number | null
  caught: boolean
  /** Quantos gestos o fingidor sobreviveu. */
  survived: number
  hits: Record<string, number>
  gains: Record<string, number>
}

export type HistoryEntry = { round: number; mode: RoundKind; faker: number | null; caught: boolean; survived: number; hits: Record<string, number> }

export type State = BaseState & {
  phase: Phase
  round: number
  totalRounds: number
  /** 1 a 3. */
  gesture: number
  talkMs: number
  chaosOn: boolean
  flavor: number
  kind: GestureKind
  /** A ordem, pública a partir do `talk`. */
  order: string | null
  /** Acusados que eram inocentes nesta rodada. */
  cleared: number[]
  played: Played[]
  verdict: Verdict | null
  result: FqResult | null
  acted: number[]
  scores: Record<string, number>
  history: HistoryEntry[]
  private: Record<string, FqCard | FqMesa>
}

export const ANSWER_PHASES: readonly Phase[] = ['order', 'vote']

export const keyFor = (phase: Phase, round: number, gesture: number) => `${phase}-${round}-${gesture}`

// ---------------------------------------------------------------------------
// Leituras e regras puras
// ---------------------------------------------------------------------------

export function phaseTotalMs(state: Pick<State, 'phase' | 'talkMs'>): number {
  switch (state.phase) {
    case 'order':
      return ORDER_SECONDS * 1000
    case 'gesture':
      return COUNT_MS + HOLD_SECONDS * 1000
    case 'talk':
      return REVEAL_SECONDS * 1000 + state.talkMs
    case 'vote':
      return VOTE_SECONDS * 1000
    case 'verdict':
      return VERDICT_SECONDS * 1000
    case 'result':
      return RESULT_SECONDS * 1000
    default:
      return 0
  }
}

export function asCard(value: unknown): FqCard | null {
  if (!value || typeof value !== 'object' || !('fake' in value) || !('text' in value)) return null
  return value as FqCard
}

const EMPTY_DECKS: Record<GestureKind, number[]> = { mao: [], apontar: [], dedos: [], careta: [], pose: [] }
const EMPTY_MESA: FqMesa = { mode: 'normal', faker: null, plan: ['mao'], order: ORDERS.mao[0], decks: EMPTY_DECKS, hits: {} }

export function mesaOf(state: State): FqMesa {
  const mesa = state.private?.[MESA_KEY]
  return mesa && 'plan' in mesa ? mesa : EMPTY_MESA
}

function allOnlineIn(ctx: EngineCtx, roster: readonly number[], ids: readonly number[]) {
  const online = onlineRoster(ctx, roster)
  return online.length > 0 && online.every((id) => ids.includes(id))
}

/** Em quem dá para votar: qualquer um da rodada, menos eu e os já inocentados. */
export function targetsFor(state: Pick<State, 'roster' | 'cleared'>, voter: number): number[] {
  return state.roster.filter((id) => id !== voter && !state.cleared.includes(id))
}

/**
 * Pontos da rodada. `survived` = gestos em que o fingidor não foi pego.
 * - Cada voto certo: +1 (mesmo que a mesa erre).
 * - Pegaram: cada um da mesa +1. O fingidor leva +1 por gesto sobrevivido.
 * - Terminou a rodada sem ser pego: +1 de bônus.
 * - Malucas: o acusado leva +2; ninguém fingindo e ninguém acusado, +1 geral.
 */
export function scoreRound(input: {
  roster: readonly number[]
  mode: RoundKind
  faker: number | null
  hits: Record<string, number>
  caught: boolean
  survived: number
  accused: number | null
}): Record<string, number> {
  const { roster, mode, faker, hits, caught, survived, accused } = input
  const gains: Record<string, number> = {}
  const give = (id: number, points: number) => {
    if (points) gains[String(id)] = (gains[String(id)] ?? 0) + points
  }
  if (mode !== 'normal') {
    if (accused !== null) give(accused, CONSOLATION_POINTS)
    else if (mode === 'nobody') for (const id of roster) give(id, PEACE_POINTS)
    return gains
  }
  for (const id of roster) {
    if (id === faker) continue
    give(id, (hits[String(id)] ?? 0) * HIT_POINTS + (caught ? CATCH_POINTS : 0))
  }
  if (faker !== null) give(faker, survived * SURVIVE_POINTS + (caught ? 0 : ESCAPE_BONUS))
  return gains
}

/** Três tipos diferentes, do mais fácil de fingir ao mais difícil. */
export function drawPlan(rng: () => number): GestureKind[] {
  const first = pick(['mao', 'dedos', 'apontar'] as const, rng)
  const second = pick((['apontar', 'dedos', 'careta'] as const).filter((kind) => kind !== first), rng)
  const third = pick((['careta', 'pose'] as const).filter((kind) => kind !== second), rng)
  return [first, second, third]
}

// ---------------------------------------------------------------------------
// Transições
// ---------------------------------------------------------------------------

/** Abre o gesto: sorteia a ordem e entrega o texto de cada celular. */
function startGesture(state: State, ctx: EngineCtx, mesa: FqMesa, gesture: number): State {
  const kind = mesa.plan[gesture - 1] ?? 'pose'
  const deck = mesa.decks[kind].length ? mesa.decks[kind] : shuffle(ORDERS[kind].map((_, index) => index), ctx.rng)
  const order = ORDERS[kind][deck[0]] ?? ORDERS[kind][0]
  const next: FqMesa = { ...mesa, order, decks: { ...mesa.decks, [kind]: deck.slice(1) } }
  const fakes = shuffle(KIND_INFO[kind].fake, ctx.rng)
  const secrets: State['private'] = { [MESA_KEY]: next }
  state.roster.forEach((id, index) => {
    const fake = mesa.mode === 'everyone' || id === mesa.faker
    secrets[String(id)] = { fake, text: fake ? fakes[index % fakes.length] : order }
  })
  return {
    ...state,
    phase: 'order',
    gesture,
    kind,
    order: null,
    flavor: randomInt(ctx.rng, 0, 9999),
    inputKey: keyFor('order', state.round, gesture),
    deadline: answerDeadline(ctx.now, ORDER_SECONDS),
    acted: [],
    verdict: null,
    private: secrets,
  }
}

function startRound(state: State, ctx: EngineCtx, round: number, decks: FqMesa['decks']): State {
  const used = state.history.map((entry) => entry.mode)
  const mode = chaosRoll<RoundKind>(ctx.rng, round, state.chaosOn, used, { chance: CHAOS_CHANCE, kinds: ['everyone', 'nobody'] }) ?? 'normal'
  const online = onlineRoster(ctx, state.roster)
  const pool = online.length ? online : state.roster
  const times = (id: number) => state.history.filter((entry) => entry.faker === id).length
  const fewest = Math.min(...pool.map(times))
  const faker = mode === 'normal' ? pick(pool.filter((id) => times(id) === fewest), ctx.rng) : null
  const mesa: FqMesa = { mode, faker, plan: drawPlan(ctx.rng), order: '', decks, hits: {} }
  return startGesture({ ...state, round, cleared: [], played: [], result: null }, ctx, mesa, 1)
}

function stepOrder(state: State, ctx: EngineCtx): State {
  const ready = state.roster.filter((id) => inputFor(ctx, state.inputKey, id)?.ready === true)
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, ready)) return withActed(state, ready)
  return { ...state, phase: 'gesture', inputKey: keyFor('gesture', state.round, state.gesture), deadline: ctx.now + COUNT_MS + HOLD_SECONDS * 1000, acted: [] }
}

function stepTalk(state: State, ctx: EngineCtx): State {
  const ready = state.roster.filter((id) => inputFor(ctx, state.inputKey, id)?.ready === true)
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, ready)) return withActed(state, ready)
  return { ...state, phase: 'vote', inputKey: keyFor('vote', state.round, state.gesture), deadline: answerDeadline(ctx.now, VOTE_SECONDS), acted: [] }
}

export function collectVotes(state: State, ctx: EngineCtx): Record<string, number> {
  const votes: Record<string, number> = {}
  for (const voter of state.roster) {
    const target = inputFor(ctx, state.inputKey, voter)?.vote
    if (typeof target === 'number' && targetsFor(state, voter).includes(target)) votes[String(voter)] = target
  }
  return votes
}

function stepVote(state: State, ctx: EngineCtx): State {
  const votes = collectVotes(state, ctx)
  const acted = state.roster.filter((id) => String(id) in votes)
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, acted)) return withActed(state, acted)
  const mesa = mesaOf(state)
  const entries = tally(votes)
  const top = topIds(entries)
  const accused = top.length === 1 ? top[0] : null
  const guilty = accused !== null && (mesa.mode === 'everyone' || accused === mesa.faker)
  const hits = { ...mesa.hits }
  if (mesa.faker !== null) {
    for (const [voter, target] of Object.entries(votes)) if (target === mesa.faker) hits[voter] = (hits[voter] ?? 0) + 1
  }
  return {
    ...state,
    phase: 'verdict',
    inputKey: keyFor('verdict', state.round, state.gesture),
    deadline: deadlineIn(ctx.now, VERDICT_SECONDS),
    acted,
    verdict: { votes, tally: entries, top, accused, guilty },
    cleared: accused !== null && !guilty ? [...state.cleared, accused] : state.cleared,
    played: [...state.played, { kind: state.kind, order: mesa.order, accused, guilty }],
    private: { ...state.private, [MESA_KEY]: { ...mesa, hits } },
  }
}

function afterVerdict(state: State, ctx: EngineCtx): State {
  const mesa = mesaOf(state)
  const guilty = state.verdict?.guilty ?? false
  // Todos os outros já foram inocentados: seguir seria entregar o fingidor.
  const suspects = state.roster.filter((id) => !state.cleared.includes(id)).length
  if (guilty || mesa.mode !== 'normal' || state.gesture >= MAX_GESTURES || suspects <= 1) return finishRound(state, ctx)
  return startGesture(state, ctx, mesa, state.gesture + 1)
}

function finishRound(state: State, ctx: EngineCtx): State {
  const mesa = mesaOf(state)
  const guilty = state.verdict?.guilty ?? false
  const caught = mesa.mode === 'normal' && guilty
  const survived = mesa.mode === 'normal' ? state.gesture - (caught ? 1 : 0) : 0
  const gains = scoreRound({ roster: state.roster, mode: mesa.mode, faker: mesa.faker, hits: mesa.hits, caught, survived, accused: state.verdict?.accused ?? null })
  const base = { mode: mesa.mode, faker: mesa.faker, caught, survived, hits: mesa.hits }
  return {
    ...state,
    phase: 'result',
    inputKey: keyFor('result', state.round, state.gesture),
    deadline: deadlineIn(ctx.now, RESULT_SECONDS),
    acted: [],
    result: { ...base, gains },
    scores: addScores(state.scores, gains),
    history: [...state.history, { round: state.round, ...base }],
  }
}

export const engine: HalloweenEngine<State> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const decks = Object.fromEntries(KINDS.map((kind) => [kind, shuffle(ORDERS[kind].map((_, index) => index), ctx.rng)])) as FqMesa['decks']
    const blank: State = {
      phase: 'order',
      inputKey: '',
      deadline: null,
      roster,
      over: false,
      round: 0,
      totalRounds: readOption<number>(ctx.options, 'rounds', DEFAULT_ROUNDS, ROUND_CHOICES),
      gesture: 1,
      talkMs: readOption<number>(ctx.options, 'talkSeconds', DEFAULT_TALK_SECONDS, TALK_CHOICES) * 1000,
      chaosOn: readOption<boolean>(ctx.options, 'chaos', true),
      flavor: 0,
      kind: 'mao',
      order: null,
      cleared: [],
      played: [],
      verdict: null,
      result: null,
      acted: [],
      scores: emptyScores(roster),
      history: [],
      private: {},
    }
    return startRound(blank, ctx, 1, decks)
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'order':
        return stepOrder(state, ctx)
      case 'gesture':
        if (!timeUp(state, ctx)) return state
        return {
          ...state,
          phase: 'talk',
          order: mesaOf(state).order,
          inputKey: keyFor('talk', state.round, state.gesture),
          deadline: ctx.now + REVEAL_SECONDS * 1000 + state.talkMs,
          acted: [],
        }
      case 'talk':
        return stepTalk(state, ctx)
      case 'vote':
        return stepVote(state, ctx)
      case 'verdict':
        return timeUp(state, ctx) ? afterVerdict(state, ctx) : state
      case 'result':
        if (!timeUp(state, ctx)) return state
        if (state.round >= state.totalRounds) return { ...state, phase: 'final', over: true, deadline: null, acted: [] }
        return startRound(state, ctx, state.round + 1, mesaOf(state).decks)
      default:
        return state
    }
  },

  bot(state, playerId, ctx) {
    if (state.over || !state.roster.includes(playerId)) return null
    switch (state.phase) {
      case 'order':
        return ctx.rng() < 0.25 ? { ready: true } : null
      case 'talk':
        return ctx.rng() < 700 / Math.max(1000, state.talkMs) ? { ready: true } : null
      case 'vote': {
        const targets = targetsFor(state, playerId)
        if (!targets.length) return null
        const faker = mesaOf(state).faker
        // A cada gesto a mesa desconfia mais.
        const suspicion = 0.15 + 0.15 * state.gesture
        return { vote: faker !== null && faker !== playerId && ctx.rng() < suspicion ? faker : pick(targets, ctx.rng) }
      }
      default:
        return null
    }
  },
}

// ---------------------------------------------------------------------------
// Prêmios do fim
// ---------------------------------------------------------------------------

export type FqAwards = {
  ranking: RankEntry[]
  champions: number[]
  topScore: number
  /** Quem mais sobreviveu fingindo. */
  actors: number[]
  survived: number
  /** Quem mais votou certo. */
  sniffers: number[]
  hits: number
}

function leaders(roster: readonly number[], count: (id: number) => number) {
  const best = Math.max(0, ...roster.map(count))
  return { ids: best > 0 ? roster.filter((id) => count(id) === best) : [], best }
}

export function finalAwards(state: Pick<State, 'scores' | 'roster' | 'history'>): FqAwards {
  const order = ranking(state.scores, state.roster)
  const topScore = order[0]?.score ?? 0
  const actors = leaders(state.roster, (id) => state.history.filter((entry) => entry.faker === id).reduce((sum, entry) => sum + entry.survived, 0))
  const sniffers = leaders(state.roster, (id) => state.history.reduce((sum, entry) => sum + (entry.hits[String(id)] ?? 0), 0))
  return {
    ranking: order,
    champions: topScore > 0 ? order.filter((entry) => entry.score === topScore).map((entry) => entry.id) : [],
    topScore,
    actors: actors.ids,
    survived: actors.best,
    sniffers: sniffers.ids,
    hits: sniffers.best,
  }
}
