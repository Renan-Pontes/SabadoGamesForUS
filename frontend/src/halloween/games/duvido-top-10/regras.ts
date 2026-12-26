import { answerDeadline, deadlineIn, readOption } from '../../engine/helpers'
import type { BaseState, EngineCtx } from '../../engine/types'
import { listaPorId, montaBaralho, type Nivel, type Tema } from './baralho'
import type { TopCategory, TopItem, TopList } from './listas/tipos'

/** Estado e regras miúdas (vidas, roda, leitor), usados pelo motor e pelas correções do host. */

export type Phase = 'intro' | 'turn' | 'last' | 'doubt' | 'verdict' | 'suspense' | 'result' | 'reveal' | 'final'

/** in = estava na lista; out = não estava; repeat = já tinham falado; time = estourou; all = saíram os dez; cancel = ninguém perde. */
export type VerdictKind = 'in' | 'out' | 'repeat' | 'time' | 'all' | 'cancel'

export type Verdict = {
  kind: VerdictKind
  /** Posição tocada pelo leitor (0 = 1º lugar). */
  item: number | null
  name: string | null
  detail: string | null
  loser: number | null
  /** Quem se deu bem na dúvida. */
  winner: number | null
  cost: number
}

/** O último erro que custou vida: é o que o host pode inverter. */
export type LastCall = {
  loser: number
  winner: number | null
  kind: VerdictKind
  cost: number
  /** Vidas que saíram de verdade (quem tinha 1 não perde 2). */
  taken: number
  round: number
}

export type VarNote = {
  n: number
  at: number
  type: 'flip' | 'give' | 'take' | 'revive' | 'reader' | 'list' | 'back' | 'undoubt' | 'next'
  a: number | null
  b: number | null
}

export type Stats = { said: number; right: number; wrong: number }

export type State = BaseState & {
  phase: Phase
  round: number
  /** Só cresce: cada pedido de resposta tem a sua chave. */
  seq: number
  /** Ordem da roda (fixa). */
  ring: number[]
  lives: Record<string, number>
  maxLives: number
  /** Quantas vidas um erro custa nesta lista. */
  cost: number
  /** Ordem em que foram caindo. */
  fallen: number[]
  deck: string[]
  deckAt: number
  list: { id: string; title: string; category: TopCategory; level: number }
  /** null = sem leitor: a TV abre a lista na dúvida e a dupla decide. */
  reader: number | null
  /** O host escolheu quem lê a próxima. */
  nextReader: number | null
  reads: Record<string, number>
  starter: number
  turn: number | null
  /** Quem já falou nesta lista, em ordem. */
  trail: number[]
  turnAt: number
  /** Instante do último FALEI (relógio do servidor), para desempatar com a dúvida. */
  saidAt: number
  turnSeconds: number
  passes: number
  /** A chave da vez anterior: dúvida que chegou atrasada ainda conta. */
  prevKey: string | null
  doubt: { by: number; target: number; key: string } | null
  verdict: Verdict | null
  /** Dupla sem acordo: agora só o host responde. */
  split: boolean
  takeovers: number
  lastCall: LastCall | null
  reveal: TopList | null
  note: VarNote | null
  stats: Record<string, Stats>
  readerGoneAt: number | null
  turnGoneAt: number | null
  waits: number
  startedAt: number
  /** Tempo de jogo antes da final (0 = sem limite). */
  budgetMs: number
  finale: boolean
  /** Listas que ainda cabem na final. */
  finaleLeft: number
  private?: Record<string, { list: TopList }>
}

export const INTRO_S = 7
export const DOUBT_S = 0.9
export const VERDICT_S = 25
export const SUSPENSE_S = 1.7
export const RESULT_S = 5
export const REVEAL_S = 9.5
/** A última revelação dura mais: é a última chance de o host corrigir. */
export const LAST_REVEAL_S = 14
export const LAST_CALL_S = 7
export const GONE_MS = 4000
export const MAX_ROUNDS = 80
export const FINALE_LISTS = 3
/** Depois desta fração do tempo, erro vale 2 vidas. */
export const DOUBLE_FROM = 0.6
export const BUDGET_MS = { rapida: 7.5 * 60_000, normal: 13 * 60_000, livre: 0 } as const

export type Settings = { tema: Tema; nivel: Nivel; vidas: number; duracao: keyof typeof BUDGET_MS; tempo: number }

export function settingsOf(options: Record<string, unknown>): Settings {
  return {
    tema: readOption<Tema>(options, 'temas', 'tudo', ['tudo', 'mundo-brasil', 'telas', 'esporte', 'mesa', 'ciencia']),
    nivel: readOption<Nivel>(options, 'nivel', 'misturado', ['facil', 'misturado', 'dificil']),
    vidas: readOption<number>(options, 'vidas', 5, [3, 5]),
    duracao: readOption<keyof typeof BUDGET_MS>(options, 'duracao', 'normal', ['rapida', 'normal', 'livre']),
    tempo: readOption<number>(options, 'tempo', 20, [15, 20, 30]),
  }
}

// ---------------------------------------------------------------------------
// Quem está na roda
// ---------------------------------------------------------------------------

export function livesOf(state: Pick<State, 'lives'>, id: number): number {
  return state.lives[String(id)] ?? 0
}

export function aliveIds(state: Pick<State, 'lives' | 'ring'>): number[] {
  return state.ring.filter((id) => livesOf(state, id) > 0)
}

/** Vivos menos o leitor: quem fala e quem duvida nesta lista. */
export function circleIds(state: Pick<State, 'lives' | 'ring' | 'reader'>): number[] {
  return aliveIds(state).filter((id) => id !== state.reader)
}

export function isOnline(ctx: EngineCtx, id: number): boolean {
  return ctx.players.some((player) => player.id === id && player.online)
}

export function onlineCircle(state: State, ctx: EngineCtx): number[] {
  return circleIds(state).filter((id) => isOnline(ctx, id))
}

/** O próximo da roda depois de `id` (online tem preferência); null se só sobrou ele. */
export function nextAfter(state: State, ctx: EngineCtx, id: number): number | null {
  const start = state.ring.indexOf(id)
  const around = state.ring.map((_, index) => state.ring[(start + 1 + index) % state.ring.length]).filter((other) => other !== id)
  const circle = new Set(circleIds(state))
  const able = around.filter((other) => circle.has(other))
  return able.find((other) => isOnline(ctx, other)) ?? able[0] ?? null
}

export function lastSpeaker(state: Pick<State, 'trail'>): number | null {
  return state.trail.at(-1) ?? null
}

/** Quem pode duvidar agora: vivos, fora o leitor e quem acabou de falar. */
export function doubters(state: State): number[] {
  const last = lastSpeaker(state)
  return last === null ? [] : circleIds(state).filter((id) => id !== last)
}

// ---------------------------------------------------------------------------
// Leitor
// ---------------------------------------------------------------------------

function leastRead(state: State, ids: readonly number[]): number | null {
  const reads = (id: number) => state.reads[String(id)] ?? 0
  return [...ids].sort((a, b) => reads(a) - reads(b) || state.ring.indexOf(a) - state.ring.indexOf(b))[0] ?? null
}

/**
 * Quem lê: eliminado online primeiro, em rodízio; senão um vivo, desde que
 * ainda sobrem dois para jogar. `avoid` = quem não pode (está na dúvida, na vez).
 */
export function pickReader(state: State, ctx: EngineCtx, avoid: readonly number[] = []): number | null {
  const free = state.ring.filter((id) => isOnline(ctx, id) && !avoid.includes(id))
  const dead = free.filter((id) => livesOf(state, id) <= 0)
  if (dead.length) return leastRead(state, dead)
  const online = aliveIds(state).filter((id) => isOnline(ctx, id))
  if (online.length < 3) return null
  return leastRead(state, free)
}

/** Entrega a lista ao leitor (e só a ele). */
export function withReader(state: State, reader: number | null, lists: readonly TopList[]): State {
  const next: State = { ...state, reader, readerGoneAt: null }
  delete next.private
  if (reader === null) return next
  return {
    ...next,
    reads: { ...state.reads, [reader]: (state.reads[String(reader)] ?? 0) + 1 },
    private: { [reader]: { list: listaPorId(lists, state.list.id) } },
  }
}

// ---------------------------------------------------------------------------
// Vidas
// ---------------------------------------------------------------------------

/** Muda as vidas de alguém, entre 0 e o máximo, e mantém a fila dos eliminados certa. */
export function changeLives(state: State, id: number, delta: number): State {
  const before = livesOf(state, id)
  const after = Math.max(0, Math.min(state.maxLives, before + delta))
  if (after === before) return state
  const fallen = state.fallen.filter((other) => other !== id)
  return { ...state, lives: { ...state.lives, [id]: after }, fallen: after === 0 ? [...fallen, id] : fallen }
}

export function bump(state: State, id: number | null, field: keyof Stats, by = 1): State {
  if (id === null) return state
  const mine = state.stats[String(id)] ?? { said: 0, right: 0, wrong: 0 }
  return { ...state, stats: { ...state.stats, [id]: { ...mine, [field]: Math.max(0, mine[field] + by) } } }
}

/** Foi numa dúvida (e não no relógio)? Então conta acerto e erro de quem duvidou. */
export function doubterOf(call: Pick<LastCall, 'kind' | 'loser' | 'winner'>): { id: number | null; right: boolean } {
  if (call.kind === 'in') return { id: call.loser, right: false }
  if (call.kind === 'out' || call.kind === 'repeat') return { id: call.winner, right: true }
  return { id: null, right: false }
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

/** Começa a vez de `turn`, com chave e relógio novos. */
export function startTurn(state: State, now: number, turn: number, extra: Partial<State> = {}): State {
  const seq = state.seq + 1
  return {
    ...state,
    phase: 'turn',
    turn,
    seq,
    inputKey: `t${seq}`,
    prevKey: null,
    doubt: null,
    verdict: null,
    split: false,
    reveal: null,
    turnAt: now,
    turnGoneAt: null,
    deadline: answerDeadline(now, state.turnSeconds),
    ...extra,
  }
}

/** Dez falas sem dúvida: uma última janela para duvidar antes da festa. */
export function startLast(state: State, now: number, extra: Partial<State> = {}): State {
  const seq = state.seq + 1
  return {
    ...state,
    phase: 'last',
    turn: null,
    seq,
    inputKey: `l${seq}`,
    prevKey: null,
    turnAt: now,
    turnGoneAt: null,
    deadline: answerDeadline(now, LAST_CALL_S),
    ...extra,
  }
}

export function startVerdict(state: State, now: number, extra: Partial<State> = {}): State {
  const seq = state.seq + 1
  return { ...state, phase: 'verdict', seq, inputKey: `v${seq}`, deadline: answerDeadline(now, VERDICT_S), ...extra }
}

export function costAt(state: Pick<State, 'budgetMs' | 'startedAt' | 'finale'>, now: number): number {
  if (state.finale || !state.budgetMs) return 1
  return now - state.startedAt >= state.budgetMs * DOUBLE_FROM ? 2 : 1
}

/** Abre a lista `deckAt` do baralho. `reader` undefined = o motor escolhe. */
export function startList(
  state: State,
  ctx: EngineCtx,
  lists: readonly TopList[],
  starter: number,
  options: { round: number; deckAt: number; reader?: number | null },
): State {
  let { deck } = state
  let { deckAt } = options
  if (deckAt >= deck.length) {
    const { tema, nivel } = settingsOf(ctx.options)
    deck = montaBaralho(lists, tema, nivel, ctx.rng, [], deck)
    deckAt = 0
  }
  const list = listaPorId(lists, deck[deckAt])
  const seq = state.seq + 1
  const clean: State = {
    ...state,
    phase: 'intro',
    round: options.round,
    seq,
    inputKey: `i${seq}`,
    deadline: deadlineIn(ctx.now, INTRO_S),
    deck,
    deckAt,
    list: { id: list.id, title: list.title, category: list.category, level: list.level },
    cost: costAt(state, ctx.now),
    starter,
    turn: null,
    trail: [],
    passes: 0,
    prevKey: null,
    doubt: null,
    verdict: null,
    split: false,
    takeovers: 0,
    reveal: null,
    nextReader: null,
    turnGoneAt: null,
    waits: 0,
  }
  const wanted = options.reader
  const valid = wanted !== undefined && wanted !== null && isOnline(ctx, wanted) && aliveIds(clean).filter((id) => id !== wanted).length >= 2
  const reader = valid ? wanted : pickReader(clean, ctx, [starter])
  const ready = withReader(clean, reader, lists)
  if (reader !== starter) return ready
  return { ...ready, starter: nextAfter(ready, ctx, starter) ?? starter }
}

/** Fecha a lista: resultado na TV, com a vida (se houver) já descontada. */
export function finishList(state: State, ctx: EngineCtx, lists: readonly TopList[], verdict: Verdict): State {
  let next: State = {
    ...state,
    phase: 'result',
    inputKey: `r${state.seq}`,
    deadline: deadlineIn(ctx.now, RESULT_S),
    verdict,
    split: false,
    turnGoneAt: null,
    readerGoneAt: null,
    reveal: listaPorId(lists, state.list.id),
  }
  if (verdict.loser === null) return next
  const before = livesOf(next, verdict.loser)
  next = changeLives(next, verdict.loser, -verdict.cost)
  const call: LastCall = {
    loser: verdict.loser,
    winner: verdict.winner,
    kind: verdict.kind,
    cost: verdict.cost,
    taken: before - livesOf(next, verdict.loser),
    round: state.round,
  }
  const doubter = doubterOf(call)
  return { ...bump(next, doubter.id, doubter.right ? 'right' : 'wrong'), lastCall: call }
}

export function nobodyLoses(kind: 'all' | 'cancel'): Verdict {
  return { kind, item: null, name: null, detail: null, loser: null, winner: null, cost: 0 }
}

export function itemAt(list: TopList | undefined, index: unknown): { index: number; item: TopItem } | null {
  if (!list || typeof index !== 'number' || !Number.isInteger(index) || !list.items[index]) return null
  return { index, item: list.items[index] }
}
