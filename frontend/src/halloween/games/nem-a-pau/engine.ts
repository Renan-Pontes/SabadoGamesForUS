import {
  answerDeadline,
  emptyScores,
  inputFor,
  isExpired,
  onlineRoster,
  pick,
  readOption,
  shuffle,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HInput, HalloweenEngine } from '../../engine/types'
import { QUESTIONS, familyOf, questionById, sizeOf, type Question } from './content'

/**
 * Nem a Pau!: palpites cada vez maiores até alguém gritar NEM A PAU.
 *
 * Fases: `turn` (a vez de alguém) → `call` (o carimbo; ainda dá para ver quem
 * gritou primeiro) → `swing` (resposta, tacada, galo) → próxima rodada.
 *
 * Segredo: a resposta não existe no estado até o `swing`. Enquanto a rodada
 * corre vão só o id e o texto da pergunta; o motor busca a resposta no
 * conteúdo na hora de julgar. (O conteúdo viaja no pacote do app, porque o
 * juiz pode ser o celular do host: só quem abrir o código-fonte acha.)
 */

export type Mode = 'todos' | 'vez'
export const MOVES = ['homerun', 'pinhata', 'sino', 'volta'] as const
export type Move = (typeof MOVES)[number]

/** Um palpite na mesa. `clock`: o relógio chutou por quem travou na largada. */
export type Bid = { id: number; n: number; dbl?: boolean; clock?: boolean }
/** Um grito. `clock`: o tempo estourou e o relógio gritou pela pessoa. */
export type Call = { id: number; at: number; clock?: boolean }

export type Result = {
  answer: number
  fact: string
  source: string
  bid: number
  bidder: number
  caller: number
  clock: boolean
  /** Palpite igualzinho à resposta. */
  exact: boolean
  /** Palpite maior que a resposta: quem palpitou exagerou. */
  over: boolean
  /** Quem leva a paulada. */
  loser: number
  /** O capacete segurou a paulada. */
  saved: boolean
  /** Perdeu um galo pelo NA MOSCA. */
  healed: boolean
  /** Quem ganhou capacete nesta contestação (o dobro que sobreviveu). */
  helmetTo: number | null
  move: Move
}

/** Placar que a correção do host sabe desfazer. */
type Book = {
  galos: Record<string, number>
  helmets: number[]
  /** Levou, gritou certo, cravou: para os prêmios do fim. */
  hits: Record<string, number>
  busts: Record<string, number>
  exacts: Record<string, number>
}

export type State = BaseState & {
  phase: 'turn' | 'call' | 'swing' | 'final'
  round: number
  totalRounds: number
  mode: Mode
  secs: number
  spice: boolean
  /** Cadeiras da roda, fixas. */
  seats: number[]
  /** Fila de quem fala: quem age vai para o fim, e ela continua entre as rodadas. */
  queue: number[]
  turn: number | null
  /** Conta as mudanças de vez (forma o inputKey). */
  seq: number
  turnAt: number
  /** Chave da vez anterior nesta rodada: um grito atrasado ainda vale. */
  prevKey: string | null
  /** Vezes passadas sem palpite na rodada (pular a vez não pode girar para sempre). */
  passes: number
  bids: Bid[]
  q: { id: string; cat: Question['cat']; text: string; unit: string }
  used: string[]
  calls: Call[]
  result: Result | null
  swingAt: number | null
  book: Book
  /** O placar como estava no começo da rodada. */
  before: Book
  /** Conta as correções do host (só para a tela dele confirmar). */
  fixes: number
}

export const MAX_BID = 999_999_999
/** Quem abre a rodada ainda precisa ler a pergunta. */
export const READING_SECS = 6
/** Janela do grito: os celulares têm até ~1 s de atraso, vale o primeiro no relógio do servidor. */
export const CALL_MS = 1900
export const SWING_MS = 16_000
/** Depois de tantos palpites, só vale dobrar: rodada que não anda perde a graça. */
export const FREE_BIDS = 7
/** Dobrar só rende capacete quando o número já tem tamanho. */
export const HELMET_FROM = 10

const key = (id: number) => String(id)

/** O próximo palpite só pode ser dobrando? */
export function mustDouble(bids: readonly Bid[]): boolean {
  return bids.length >= FREE_BIDS
}

/** Menor palpite aceito agora (pode passar do limite: aí só resta contestar). */
export function minBid(bids: readonly Bid[]): number {
  const last = bids[bids.length - 1]
  if (!last) return 1
  return mustDouble(bids) ? last.n * 2 : last.n + 1
}

export function isValidBid(bids: readonly Bid[], n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= minBid(bids) && n <= MAX_BID
}

/** Um palpite agora valeria capacete? (o primeiro que dobrar na rodada, por vontade própria) */
export function earnsHelmet(state: Pick<State, 'spice' | 'bids'>, n: number): boolean {
  const last = state.bids[state.bids.length - 1]
  return state.spice && !!last && last.n >= HELMET_FROM && n >= last.n * 2 && !mustDouble(state.bids) && !state.bids.some((bid) => bid.dbl)
}

function drawQuestion(used: readonly string[], ctx: EngineCtx): Question {
  const past = used.map(questionById).filter((question) => question !== null)
  const families = new Set(past.map(familyOf))
  const recent = past.slice(-3).map((question) => question.cat)
  const last = past[past.length - 1]
  // Cada peneira só vale se sobrar pergunta: nunca trava o sorteio.
  let pool: readonly Question[] = QUESTIONS
  const sift = (keep: (question: Question) => boolean) => {
    const kept = pool.filter(keep)
    if (kept.length) pool = kept
  }
  sift((question) => !used.includes(question.id))
  sift((question) => !families.has(familyOf(question)))
  // Assunto variado: não repete os três últimos temas.
  sift((question) => !recent.includes(question.cat))
  // Grandeza alternada: nunca duas seguidas do mesmo tamanho. O tamanho sai
  // antes da pergunta, com chances iguais, para as grandes aparecerem bastante.
  sift((question) => !last || sizeOf(question) !== sizeOf(last))
  const size = pick([...new Set(pool.map(sizeOf))], ctx.rng)
  return pick(pool.filter((question) => sizeOf(question) === size), ctx.rng)
}

function turnKey(round: number, seq: number) {
  return `vez-${round}-${seq}`
}

/** Próximo da fila que está online e não é o dono do último palpite. */
function nextInLine(queue: readonly number[], lastBidder: number | null, ctx: EngineCtx): number | null {
  return onlineRoster(ctx, queue).find((id) => id !== lastBidder) ?? null
}

/** Quem vem depois da pessoa da vez (para a TV mostrar a fila). */
export function upcoming(state: Pick<State, 'queue' | 'turn' | 'bids'>, onlineIds: readonly number[], count: number): number[] {
  return state.queue.filter((id) => id !== state.turn && onlineIds.includes(id)).slice(0, count)
}

function toBack(queue: readonly number[], id: number): number[] {
  return [...queue.filter((other) => other !== id), id]
}

function toFront(queue: readonly number[], id: number): number[] {
  return [id, ...queue.filter((other) => other !== id)]
}

/** Passa a vez para o próximo da fila, com chave e relógio novos. */
function openTurn(state: State, ctx: EngineCtx): State {
  const lastBidder = state.bids[state.bids.length - 1]?.id ?? null
  const seq = state.seq + 1
  const reading = state.bids.length === 0 && state.passes === 0 ? READING_SECS : 0
  return {
    ...state,
    phase: 'turn',
    turn: nextInLine(state.queue, lastBidder, ctx) ?? state.queue.find((id) => id !== lastBidder) ?? null,
    seq,
    inputKey: turnKey(state.round, seq),
    turnAt: ctx.now,
    deadline: answerDeadline(ctx.now, state.secs + reading),
  }
}

/** Abre uma rodada (ou reabre a mesma, com outra pergunta). */
function openRound(state: State, round: number, ctx: EngineCtx): State {
  const question = drawQuestion(state.used, ctx)
  return openTurn(
    {
      ...state,
      round,
      q: { id: question.id, cat: question.cat, text: question.text, unit: question.unit },
      used: [...state.used, question.id],
      bids: [],
      calls: [],
      passes: 0,
      prevKey: null,
      result: null,
      swingAt: null,
      before: state.book,
    },
    ctx,
  )
}

function nextRound(state: State, ctx: EngineCtx): State {
  if (state.round >= state.totalRounds) {
    return { ...state, phase: 'final', over: true, deadline: null, turn: null, inputKey: 'fim' }
  }
  return openRound(state, state.round + 1, ctx)
}

function addHelmet(book: Book, id: number): Book {
  return book.helmets.includes(id) ? book : { ...book, helmets: [...book.helmets, id] }
}

function placeBid(state: State, bid: Bid, ctx: EngineCtx): State {
  const covered = state.bids[state.bids.length - 1]
  return openTurn(
    {
      ...state,
      bids: [...state.bids, bid],
      // O dobro que ninguém contestou sobreviveu: capacete.
      book: covered?.dbl ? addHelmet(state.book, covered.id) : state.book,
      queue: toBack(state.queue, bid.id),
      prevKey: state.inputKey,
    },
    ctx,
  )
}

/** Hora do toque medida no celular, sem deixar ninguém "gritar no passado". */
function touchedAt(input: HInput, state: State, ctx: EngineCtx): number {
  const at = input.at
  return typeof at === 'number' && Number.isFinite(at) ? Math.min(ctx.now, Math.max(state.turnAt - 3000, at)) : ctx.now
}

/** Gritos válidos contra o último palpite, do primeiro para o último. */
function callsNow(state: State, ctx: EngineCtx): Call[] {
  const last = state.bids[state.bids.length - 1]
  if (!last) return []
  const able = state.mode === 'todos' ? state.roster : state.turn === null ? [] : [state.turn]
  const calls: Call[] = []
  for (const id of able) {
    if (id === last.id) continue
    const input = ctx.inputs[id]
    if (!input || input.call !== true) continue
    // Grito que chegou enquanto a vez mudava vale contra o palpite novo, que é
    // ainda maior: nunca piora a vida de quem gritou.
    const late = state.mode === 'todos' && state.prevKey !== null && input.k === state.prevKey
    if (input.k !== state.inputKey && !late) continue
    calls.push({ id, at: touchedAt(input, state, ctx) })
  }
  return calls.sort((a, b) => a.at - b.at || state.queue.indexOf(a.id) - state.queue.indexOf(b.id))
}

function openCall(state: State, calls: Call[], ctx: EngineCtx): State {
  return { ...state, phase: 'call', calls, deadline: ctx.now + CALL_MS }
}

function bump(record: Record<string, number>, id: number, delta: number): Record<string, number> {
  return { ...record, [key(id)]: Math.max(0, (record[key(id)] ?? 0) + delta) }
}

/** A hora da verdade: compara, distribui galo e capacete e escolhe a tacada. */
function openSwing(state: State, ctx: EngineCtx): State {
  const question = questionById(state.q.id)
  const bid = state.bids[state.bids.length - 1]
  const call = state.calls[0]
  if (!question || !bid || !call) return nextRound(state, ctx)

  const exact = bid.n === question.answer
  const over = bid.n > question.answer
  const loser = over ? bid.id : call.id
  let book = state.book
  const saved = book.helmets.includes(loser)
  if (saved) book = { ...book, helmets: book.helmets.filter((id) => id !== loser) }
  else book = { ...book, galos: bump(book.galos, loser, 1), hits: bump(book.hits, loser, 1) }
  if (over && !call.clock) book = { ...book, busts: bump(book.busts, call.id, 1) }

  const healed = state.spice && exact && (book.galos[key(bid.id)] ?? 0) > 0
  if (exact) book = { ...book, exacts: bump(book.exacts, bid.id, 1) }
  if (healed) book = { ...book, galos: bump(book.galos, bid.id, -1) }

  const helmetTo = bid.dbl && !over && !book.helmets.includes(bid.id) ? bid.id : null
  if (helmetTo !== null) book = addHelmet(book, helmetTo)

  const moves = MOVES.filter((move) => move !== state.result?.move)
  // Quem levou abre a próxima; o resto da fila continua de onde parou.
  const queue = toFront(toBack(state.queue, call.id), loser)
  return {
    ...state,
    phase: 'swing',
    turn: null,
    queue,
    book,
    inputKey: `tacada-${state.round}-${state.seq}`,
    swingAt: ctx.now,
    deadline: ctx.now + SWING_MS,
    result: {
      answer: question.answer,
      fact: question.fact,
      source: question.source,
      bid: bid.n,
      bidder: bid.id,
      caller: call.id,
      clock: call.clock === true,
      exact,
      over,
      loser,
      saved,
      healed,
      helmetTo,
      move: moves[(state.round + state.seq + state.used.length) % moves.length],
    },
  }
}

/** A vez passa sem palpite nem castigo; se a roda inteira passou, a pergunta morreu. */
function passTurn(state: State, ctx: EngineCtx): State {
  const passes = state.passes + 1
  if (passes >= Math.max(2, onlineRoster(ctx, state.roster).length)) return nextRound(state, ctx)
  const queue = state.turn === null ? state.queue : toBack(state.queue, state.turn)
  return openTurn({ ...state, passes, queue, prevKey: state.inputKey }, ctx)
}

/** Correções do host. Tudo aqui é regra pura: comando desconhecido devolve o mesmo estado. */
function applyCommand(state: State, ctx: EngineCtx): State {
  const command = ctx.command
  if (!command) return state
  const fixes = state.fixes + 1
  switch (command.type) {
    case 'fix-galo': {
      const { target, delta } = command
      if (typeof target !== 'number' || !state.roster.includes(target)) return state
      if (delta !== 1 && delta !== -1) return state
      if (delta === -1 && (state.book.galos[key(target)] ?? 0) === 0) return state
      const fix = (book: Book): Book => ({ ...book, galos: bump(book.galos, target, delta) })
      return { ...state, fixes, book: fix(state.book), before: fix(state.before) }
    }
    case 'fix-pergunta':
      return state.phase === 'turn' ? openRound({ ...state, fixes, book: state.before }, state.round, ctx) : state
    case 'fix-rodada':
      // Desfaz tudo que a rodada mexeu e joga de novo, com outra pergunta.
      return openRound({ ...state, fixes, book: state.before }, state.round, ctx)
    case 'fix-vez':
      return state.phase === 'turn' ? passTurn({ ...state, fixes }, ctx) : state
    default:
      return state
  }
}

function stepTurn(state: State, ctx: EngineCtx, skip: boolean): State {
  const last = state.bids[state.bids.length - 1] ?? null
  const holder = state.turn
  const calls = callsNow(state, ctx)
  const input = holder === null ? undefined : inputFor(ctx, state.inputKey, holder)
  const bid = holder !== null && holder !== last?.id && input && isValidBid(state.bids, input.bid) ? input.bid : null

  // Palpite e grito no mesmo instante: vale quem tocou primeiro.
  if (calls.length && (bid === null || !input || calls[0].at <= touchedAt(input, state, ctx))) return openCall(state, calls, ctx)
  if (bid !== null && holder !== null) {
    return placeBid(state, earnsHelmet(state, bid) ? { id: holder, n: bid, dbl: true } : { id: holder, n: bid }, ctx)
  }
  if (skip) return passTurn(state, ctx)

  const online = onlineRoster(ctx, state.roster)
  if (holder === null || !online.includes(holder)) {
    // Caiu a internet de quem estava na vez: passa sem pena.
    if (nextInLine(state.queue, last?.id ?? null, ctx) !== null) return openTurn(state, ctx)
    return isExpired(state.deadline, ctx.now) ? nextRound(state, ctx) : state
  }
  if (!isExpired(state.deadline, ctx.now)) return state
  // Tempo estourado: com palpite na mesa, o relógio grita por você; na largada, ele chuta 1.
  if (last) return openCall(state, [{ id: holder, at: ctx.now, clock: true }], ctx)
  return placeBid(state, { id: holder, n: 1, clock: true }, ctx)
}

function stepCall(state: State, ctx: EngineCtx, skip: boolean): State {
  const live = callsNow(state, ctx)
  const clock = state.calls.filter((call) => call.clock && !live.some((other) => other.id === call.id))
  // Quem já entrou na lista não sai (o celular dele pode ter seguido em frente).
  const kept = state.calls.filter((call) => !call.clock && !live.some((other) => other.id === call.id))
  const calls = [...live, ...kept, ...clock].sort((a, b) => a.at - b.at)
  const next = calls.length === state.calls.length ? state : { ...state, calls }
  return skip || isExpired(state.deadline, ctx.now) ? openSwing(next, ctx) : next
}

function blankBook(ids: readonly number[]): Book {
  return { galos: emptyScores(ids), helmets: [], hits: emptyScores(ids), busts: emptyScores(ids), exacts: emptyScores(ids) }
}

export const engine: HalloweenEngine<State> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const seats = shuffle(roster, ctx.rng)
    const book = blankBook(roster)
    const base: State = {
      phase: 'turn',
      inputKey: '',
      deadline: null,
      roster,
      over: false,
      round: 0,
      totalRounds: readOption(ctx.options, 'rounds', 10, [8, 10, 15]),
      mode: readOption<string>(ctx.options, 'mode', 'todos', ['todos', 'vez']) as Mode,
      secs: readOption(ctx.options, 'secs', 25, [15, 25, 40]),
      spice: readOption(ctx.options, 'spice', true),
      seats,
      queue: seats,
      turn: null,
      seq: 0,
      turnAt: ctx.now,
      prevKey: null,
      passes: 0,
      bids: [],
      q: { id: '', cat: 'brasil', text: '', unit: '' },
      used: [],
      calls: [],
      result: null,
      swingAt: null,
      book,
      before: book,
      fixes: 0,
    }
    return openRound(base, 1, ctx)
  },

  step(state, ctx) {
    if (state.over) return state
    const skip = ctx.command?.type === 'skip'
    let current = skip ? state : applyCommand(state, ctx)
    if (current === state) {
      if (state.phase === 'turn') current = stepTurn(state, ctx, skip)
      else if (state.phase === 'call') current = stepCall(state, ctx, skip)
      else if (state.phase === 'swing' && (skip || isExpired(state.deadline, ctx.now))) current = nextRound(state, ctx)
    }
    // Assenta: um grito que chegou junto com o palpite já vale contra ele, no
    // mesmo passo. Assim repetir o passo com as mesmas respostas não muda nada.
    for (let guard = 0; current !== state && guard < 4 && current.phase === 'turn'; guard += 1) {
      const settled = stepTurn(current, { ...ctx, command: null }, false)
      if (settled === current) break
      current = settled
    }
    return current
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'turn') return null
    const question = questionById(state.q.id)
    const last = state.bids[state.bids.length - 1]
    const at = ctx.now
    // O bot "acha" um número perto da resposta e decide por ele.
    const hunch = Math.max(1, Math.round((question?.answer ?? 100) * (0.45 + ctx.rng() * 1.1)))
    if (playerId !== state.turn) {
      if (state.mode !== 'todos' || !last || last.id === playerId) return null
      return last.n > hunch * 1.5 && ctx.rng() < 0.2 ? { call: true, at } : null
    }
    const min = minBid(state.bids)
    if (last && (last.n >= hunch || min > MAX_BID || min > hunch * 1.6)) return { call: true, at }
    const start = last?.n ?? hunch * 0.15
    return { bid: Math.min(MAX_BID, Math.max(min, Math.round(start + (hunch - start) * (0.2 + ctx.rng() * 0.5)))), at }
  },
}
