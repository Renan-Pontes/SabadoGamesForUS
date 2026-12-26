import {
  GRACE_MS,
  addScores,
  allOnlineActed,
  deadlineIn,
  emptyScores,
  inputFor,
  onlineRoster,
  readOption,
  refreshActed,
  shuffle,
  timeUp,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { BULLSEYE_MS, CRAZY_POOL, MIN_FOR_PAIRS, ROUNDS, TOO_EARLY_MS, type RoundKind } from './content'

/**
 * Estoura no Zero: a TV conta, o número some e cada um toca na garrafa quando
 * acha que deu zero.
 *
 * O instante do toque é medido no CELULAR, no relógio do servidor, e viaja
 * dentro da resposta (`{ at }`): a rede atrasa a entrega, nunca o resultado.
 * O motor só confere se o instante é possível e faz a conta.
 *
 *   intro (a regra da rodada) → count (contagem) → reveal (linha do tempo) → …
 */

export const INTRO_S = 9
export const REVEAL_S = 15
/** Respiro entre a fase abrir e o primeiro número (o celular precisa descobrir). */
export const LEAD_MS = 2200
/** Quanto depois do zero ainda dá para estourar. */
export const LATE_WINDOW_MS = 4000
/** Quantos pontos perde quem molha a festa. */
export const WET_PENALTY = 1

export type Pop = {
  id: number
  /** Instante do toque menos o do zero (ms): negativo = adiantado; null = não estourou. */
  off: number | null
  /** Distância que valeu para o pódio (na dupla, a da média). null = fora. */
  dist: number | null
  place: number | null
  pts: number
}

export type PersonStats = { pops: number; sum: number; early: number; late: number; miss: number; best: number | null }

export type State = BaseState & {
  phase: 'intro' | 'count' | 'reveal' | 'final'
  round: number
  totalRounds: number
  plan: RoundKind[]
  kind: RoundKind
  /** Início da contagem e instante exato do alvo (ms do servidor). */
  startAt: number
  zeroAt: number
  /** Quando a TV para de mostrar o número (e a garrafa destrava). */
  hideAt: number
  /** Embaralha enfeites, mentiras e reações da rodada. */
  seed: number
  groups: number[][]
  pops: Pop[]
  /** Média de cada grupo na rodada de duplas (mesma ordem de `groups`). */
  groupOffs: (number | null)[]
  revealAt: number
  scores: Record<string, number>
  stats: Record<string, PersonStats>
}

// ---------------------------------------------------------------------------
// A contagem
// ---------------------------------------------------------------------------

/** Instante de cada número, em ms depois do primeiro (o último é o alvo). */
export function marksOf(kind: RoundKind): number[] {
  const { numbers, beats } = ROUNDS[kind]
  const marks = [0]
  for (let i = 1; i < numbers.length; i += 1) marks.push(marks[i - 1] + beats[(i - 1) % beats.length])
  return marks
}

/** Posição do primeiro número que NÃO aparece. */
export function hiddenIndex(kind: RoundKind): number {
  return ROUNDS[kind].numbers.indexOf(ROUNDS[kind].lastShown) + 1
}

export function countSpec(kind: RoundKind, startAt: number) {
  const marks = marksOf(kind)
  return { startAt, hideAt: startAt + marks[hiddenIndex(kind)], zeroAt: startAt + marks[marks.length - 1] }
}

/** Pontos do pódio: com 2 ou 3 pessoas, só dois lugares pontuam. */
export function podiumPoints(place: number, players: number): number {
  const table = players <= 3 ? [3, 1] : [3, 2, 1]
  return table[place - 1] ?? 0
}

/** O instante do toque, se for um toque possível nesta contagem. */
export function readPop(value: unknown, state: Pick<State, 'hideAt' | 'zeroAt'>): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const at = Math.round(value)
  if (at < state.hideAt || at > state.zeroAt + LATE_WINDOW_MS) return null
  return at - state.zeroAt
}

/** Duplas da rodada; sobrou alguém, vira um trio. */
export function makeGroups(ids: readonly number[], rng: () => number): number[][] {
  const mixed = shuffle(ids, rng)
  const groups: number[][] = []
  for (let i = 0; i + 1 < mixed.length; i += 2) groups.push([mixed[i], mixed[i + 1]])
  if (mixed.length % 2 && groups.length) groups[groups.length - 1].push(mixed[mixed.length - 1])
  return groups
}

export function makePlan(total: number, crazy: boolean, players: number, rng: () => number): RoundKind[] {
  const pool = shuffle(CRAZY_POOL.filter((kind) => kind !== 'dupla' || players >= MIN_FOR_PAIRS), rng)
  const middle = Array.from({ length: Math.max(0, total - 2) }, (_, i): RoundKind => (crazy ? pool[i % pool.length] : 'classica'))
  return ['classica', ...middle, 'virada']
}

// ---------------------------------------------------------------------------
// A conta da rodada
// ---------------------------------------------------------------------------

/** Compara no centésimo, que é o que a TV mostra: 0,12 com 0,12 é empate. */
function hundredths(ms: number) {
  return Math.round(Math.abs(ms) / 10)
}

export type Judged = { pops: Pop[]; groupOffs: (number | null)[] }

export function judge(
  offs: readonly { id: number; off: number | null }[],
  groups: readonly (readonly number[])[],
  absent: readonly number[],
  double: boolean,
): Judged {
  const offOf = new Map(offs.map((entry) => [entry.id, entry.off]))
  const units = groups.length ? groups.map((ids) => [...ids]) : offs.map((entry) => [entry.id])

  // Cada unidade (pessoa ou dupla) vale um tempo só; quem caiu da sala não derruba a dupla.
  const unitOffs = units.map((ids): number | null => {
    const present = ids.filter((id) => !absent.includes(id) || offOf.get(id) != null)
    const times = present.map((id) => offOf.get(id) ?? null)
    if (!times.length || times.some((time) => time === null)) return null
    return Math.round((times as number[]).reduce((sum, time) => sum + time, 0) / times.length)
  })

  const valid = unitOffs
    .map((off, index) => ({ index, off }))
    .filter((unit): unit is { index: number; off: number } => unit.off !== null && unit.off >= -TOO_EARLY_MS)
  const factor = double ? 2 : 1
  const byId = new Map<number, Pop>()

  units.forEach((ids, index) => {
    const off = unitOffs[index]
    const inside = valid.find((unit) => unit.index === index)
    const place = inside ? 1 + valid.filter((other) => hundredths(other.off) < hundredths(inside.off)).length : null
    for (const id of ids) {
      const own = offOf.get(id) ?? null
      let pts = 0
      if (place !== null) {
        pts = podiumPoints(place, units.length) + (Math.abs(off as number) <= BULLSEYE_MS ? 1 : 0)
      } else if (off !== null) {
        pts = -WET_PENALTY
      }
      byId.set(id, { id, off: own, dist: inside ? Math.abs(inside.off) : null, place, pts: pts > 0 ? pts * factor : pts })
    }
  })

  return {
    pops: offs.map(({ id, off }) => byId.get(id) ?? { id, off, dist: null, place: null, pts: 0 }),
    groupOffs: groups.length ? unitOffs : [],
  }
}

function bumpStats(stats: State['stats'], pops: readonly Pop[]): State['stats'] {
  const next = { ...stats }
  for (const { id, off } of pops) {
    const row = next[id] ?? { pops: 0, sum: 0, early: 0, late: 0, miss: 0, best: null }
    if (off === null) {
      next[id] = { ...row, miss: row.miss + 1 }
      continue
    }
    const far = Math.abs(off)
    next[id] = {
      pops: row.pops + 1,
      sum: row.sum + far,
      early: row.early + (off < -TOO_EARLY_MS ? 1 : 0),
      late: row.late + (off > 0 ? 1 : 0),
      miss: row.miss,
      best: row.best === null ? far : Math.min(row.best, far),
    }
  }
  return next
}

/** Ninguém fica devendo ponto: molhar a festa tira, mas não passa de zero. */
function settle(scores: Record<string, number>, pops: readonly Pop[]): Record<string, number> {
  const next = addScores(scores, Object.fromEntries(pops.map((pop) => [pop.id, pop.pts])))
  for (const key of Object.keys(next)) if (next[key] < 0) next[key] = 0
  return next
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

function openRound(state: State, round: number, ctx: EngineCtx): State {
  const kind = state.plan[round - 1] ?? 'virada'
  // Quem está fora da sala não entra em dupla (viraria peso morto do parceiro).
  const online = onlineRoster(ctx, state.roster)
  const paired = kind === 'dupla' && online.length >= MIN_FOR_PAIRS
  return {
    ...state,
    phase: 'intro',
    inputKey: `intro-${round}`,
    deadline: deadlineIn(ctx.now, INTRO_S),
    round,
    kind: kind === 'dupla' && !paired ? 'atrasada' : kind,
    seed: Math.floor(ctx.rng() * 1_000_000),
    groups: paired ? makeGroups(online, ctx.rng) : [],
    pops: [],
    groupOffs: [],
    acted: [],
    startAt: 0,
    hideAt: 0,
    zeroAt: 0,
    revealAt: 0,
  }
}

function openCount(state: State, ctx: EngineCtx): State {
  const spec = countSpec(state.kind, ctx.now + LEAD_MS)
  return {
    ...state,
    ...spec,
    phase: 'count',
    inputKey: `pop-${state.round}`,
    deadline: spec.zeroAt + LATE_WINDOW_MS + GRACE_MS,
    acted: [],
  }
}

function openReveal(state: State, ctx: EngineCtx): State {
  const offs = state.roster.map((id) => ({ id, off: readPop(inputFor(ctx, state.inputKey, id)?.at, state) }))
  const online = onlineRoster(ctx, state.roster)
  const absent = state.roster.filter((id) => !online.includes(id))
  const { pops, groupOffs } = judge(offs, state.groups, absent, state.kind === 'virada')
  return {
    ...state,
    phase: 'reveal',
    inputKey: `reveal-${state.round}`,
    deadline: deadlineIn(ctx.now, REVEAL_S),
    pops,
    groupOffs,
    revealAt: ctx.now,
    scores: settle(state.scores, pops),
    stats: bumpStats(state.stats, pops),
    acted: [],
  }
}

function finish(state: State): State {
  return { ...state, phase: 'final', inputKey: 'final', deadline: null, over: true, acted: [] }
}

/** Número que parece sorteado, mas é o mesmo a cada chamada (o bot não pode mudar de ideia). */
function botRoll(...parts: number[]): number {
  const hashed = Math.sin(parts.reduce((sum, part, i) => sum + part * (12.9898 + i * 65.31), 1)) * 43758.5453
  return hashed - Math.floor(hashed)
}

export const engine: HalloweenEngine<State> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const total = readOption(ctx.options, 'rounds', 7, [5, 7, 10])
    const crazy = readOption(ctx.options, 'crazy', true)
    const plan = makePlan(total, crazy, roster.length, ctx.rng)
    const base: State = {
      phase: 'intro',
      inputKey: 'intro-1',
      deadline: null,
      roster,
      over: false,
      round: 1,
      totalRounds: plan.length,
      plan,
      kind: 'classica',
      startAt: 0,
      hideAt: 0,
      zeroAt: 0,
      seed: 0,
      groups: [],
      pops: [],
      groupOffs: [],
      revealAt: 0,
      scores: emptyScores(roster),
      stats: {},
    }
    return openRound(base, 1, ctx)
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'intro':
        return timeUp(state, ctx) ? openCount(state, ctx) : state
      case 'count': {
        const next = refreshActed(state, ctx)
        if (timeUp(next, ctx) || allOnlineActed(ctx, next.inputKey, next.roster)) return openReveal(next, ctx)
        return next
      }
      case 'reveal':
        if (!timeUp(state, ctx)) return state
        return state.round >= state.totalRounds ? finish(state) : openRound(state, state.round + 1, ctx)
      default:
        return { ...state, over: true, deadline: null }
    }
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'count' || !state.roster.includes(playerId)) return null
    const luck = botRoll(playerId, state.round, state.seed)
    if (luck < 0.04) return null // este guardou a garrafa
    const spread = 2 * botRoll(state.seed, playerId, state.round) - 1
    // A maioria chega perto; alguns erram feio para um lado ou para o outro.
    const off = Math.round(Math.sign(spread) * Math.abs(spread) ** 1.8 * (luck < 0.2 ? 3200 : 1300))
    const at = Math.min(state.zeroAt + LATE_WINDOW_MS, Math.max(state.hideAt, state.zeroAt + off))
    return ctx.now >= at ? { at } : null
  },
}
