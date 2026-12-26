import {
  addScores,
  allOnlineActed,
  answerDeadline,
  deadlineIn,
  emptyScores,
  inputFor,
  onlineRoster,
  readOption,
  sample,
  seededRng,
  shuffle,
  slotFor,
  timeUp,
  withActed,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { blackDeck, isWild, pickOf, whiteDeck, type PackId } from './cards'

/**
 * 🃏 Foi Sem Querer: carta preta com lacuna, brancas na mão, a pior frase vence.
 *
 *   opening ─► play ─┬─ votação: reveal (uma a uma) ─► vote ─┬─► result ─► scores ─► play…
 *                    └─ leitor:  read (o leitor vira) ─► pick ┘        └─ fim: final (over)
 *
 * No modo Leitor, se ele cair ou travar, as cartas viram sozinhas e a mesa
 * vota no lugar dele. Uma combinação só vence por W.O.; nenhuma, passa reto.
 *
 * O baralho não viaja no estado: ele é refeito de `seed` + `cycle`, e só o
 * ponteiro `pos` anda. Quando acaba, as descartadas voltam embaralhadas
 * (`held` guarda quem estava nas mãos nessa hora e por isso fica de fora).
 */

export const HAND_SIZE = 5
export const OPENING_SECONDS = 8
export const VOTE_SECONDS = 30
export const RESULT_SECONDS = 9
export const EMPTY_SECONDS = 5
export const SCORES_SECONDS = 6
/** O leitor tem este tempo por carta; sem ele online, a carta fica `OFFLINE_CARD_SECONDS`. */
export const READ_SECONDS = 25
export const PICK_SECONDS = 45
export const OFFLINE_CARD_SECONDS = 5
export const MAX_WRITTEN_CHARS = 60
export const BEST_SIZE = 6
/** Teto de rodadas quando a meta é por pontos (15 pessoas dividem muito os pontos). */
export const GOAL_ROUND_CAP = 20

export const SWAP_SLOT = 'swap'

/** Tempo de cada combinação na TV: com mais gente, o desfile acelera. */
export function revealSeconds(count: number): number {
  return count <= 6 ? 6 : count <= 10 ? 5 : 4
}

export type FsqPhase = 'opening' | 'play' | 'reveal' | 'read' | 'pick' | 'vote' | 'result' | 'scores' | 'final'
export type FsqMode = 'vote' | 'reader'

/** Uma combinação: ids das brancas na ordem das lacunas; `w` = texto das escritas à mão. */
export type Combo = { c: number[]; w?: string[] }
/** Uma combinação depois da escolha: agora com autor e votos. */
export type ResultRow = { pos: number; author: number; votes: number }
export type FsqResult = {
  /** vote/reader = escolhida; solo = só uma jogou; silent = ninguém votou; none = ninguém jogou. */
  how: 'vote' | 'reader' | 'solo' | 'silent' | 'none'
  winners: number[]
  rows: ResultRow[]
}
/** Uma frase guardada para "as piores da noite". */
export type FsqBest = Combo & { b: number; author: number; votes: number; round: number }

/** O segredo de cada um: a mão, o que jogou e a vez da jogada no desfile. */
export type FsqSecret = { hand: number[]; play?: Combo; pos?: number }

export type FsqState = BaseState & {
  phase: FsqPhase
  round: number
  /** Rodadas da partida (na meta por pontos, o teto). */
  totalRounds: number
  /** Pontos para vencer, ou null na partida por rodadas. */
  goal: number | null
  mode: FsqMode
  swapMax: number
  playSeconds: number
  packs: PackId[]
  seed: number
  cycle: number
  pos: number
  held: number[]
  acted: number[]
  scores: Record<string, number>
  /** Votos recebidos na partida (desempate). */
  votes: Record<string, number>
  /** Id da carta preta da rodada. */
  black: number
  /** Leitor da rodada, ou null no modo Votação. */
  reader: number | null
  /** Quem já trocou cartas nesta rodada. */
  swapped: number[]
  /** Quantas combinações há e as que já apareceram (anônimas, na ordem). */
  count: number
  table: Combo[]
  /** O leitor sumiu e a mesa vota no lugar dele. */
  rescue: boolean
  result: FsqResult | null
  best: FsqBest[]
  private: Record<string, FsqSecret>
}

export type State = FsqState

// ---------------------------------------------------------------------------
// Baralho
// ---------------------------------------------------------------------------

type Pile = Pick<FsqState, 'seed' | 'cycle' | 'pos' | 'held' | 'packs'>

function pileOrder(pile: Pile): number[] {
  const out = new Set(pile.held)
  return shuffle(whiteDeck(pile.packs).filter((id) => !out.has(id)), seededRng(pile.seed + pile.cycle * 7919))
}

/** Compra `count` brancas. `out` = as que estão com alguém e não podem voltar no reembaralho. */
export function drawCards(pile: Pile, count: number, out: readonly number[]): { cards: number[]; pile: Pile } {
  const cards: number[] = []
  let current = pile
  let order = pileOrder(current)
  while (cards.length < count) {
    if (current.pos >= order.length) {
      const held = [...out, ...cards]
      const next = { ...current, cycle: current.cycle + 1, pos: 0, held }
      const fresh = pileOrder(next)
      if (!fresh.length) break // baralho todo na mão da mesa (não acontece com 15 × 5)
      current = next
      order = fresh
    }
    cards.push(order[current.pos])
    current = { ...current, pos: current.pos + 1 }
  }
  return { cards, pile: current }
}

const pileOf = ({ seed, cycle, pos, held, packs }: FsqState): Pile => ({ seed, cycle, pos, held, packs })
const inHands = (secrets: Record<string, FsqSecret>) => Object.values(secrets).flatMap((secret) => secret.hand)

/** A carta preta da rodada: sem repetir até acabar, e a primeira é sempre de uma lacuna. */
export function blackFor(seed: number, packs: readonly PackId[], round: number): number {
  const deck = blackDeck(packs)
  const cycle = Math.floor((round - 1) / deck.length)
  const order = shuffle(deck, seededRng(seed * 3 + 11 + cycle))
  if (cycle === 0) {
    const first = order.findIndex((id) => pickOf(id) === 1)
    ;[order[0], order[first]] = [order[first], order[0]]
  }
  return order[(round - 1) % order.length]
}

// ---------------------------------------------------------------------------
// Respostas
// ---------------------------------------------------------------------------

/** O texto escrito na carta em branco, como vai para a TV. */
export function cleanWritten(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const flat = raw
    .slice(0, MAX_WRITTEN_CHARS * 4)
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return Array.from(flat).slice(0, MAX_WRITTEN_CHARS).join('').trim().replace(/\.+$/, '')
}

const isIdList = (value: unknown): value is number[] => Array.isArray(value) && value.every((id) => typeof id === 'number')

/** A jogada da pessoa nesta rodada, ou null se não vale (carta que não tem, curinga vazio...). */
export function playOf(state: FsqState, ctx: EngineCtx, id: number): Combo | null {
  if (id === state.reader) return null
  const input = inputFor(ctx, state.inputKey, id)
  const hand = state.private[String(id)]?.hand ?? []
  const cards = input?.p
  if (!isIdList(cards) || cards.length !== pickOf(state.black) || new Set(cards).size !== cards.length) return null
  if (!cards.every((card) => hand.includes(card))) return null
  if (!cards.some(isWild)) return { c: cards }
  const texts = Array.isArray(input?.w) ? input.w : []
  const w = cards.map((card, index) => (isWild(card) ? cleanWritten(texts[index]) : ''))
  return cards.every((card, index) => !isWild(card) || w[index]) ? { c: cards, w } : null
}

/** Trocas pedidas e ainda não feitas: uma por pessoa e por rodada, até `swapMax` cartas. */
function applySwaps(state: FsqState, ctx: EngineCtx): FsqState {
  if (!state.swapMax) return state
  let next = state
  for (const id of state.roster) {
    if (id === state.reader || next.swapped.includes(id)) continue
    const asked = slotFor(ctx, SWAP_SLOT, id, state.inputKey)?.c
    if (!isIdList(asked)) continue
    const secret = next.private[String(id)]
    const out = [...new Set(asked)].filter((card) => secret.hand.includes(card)).slice(0, state.swapMax)
    if (!out.length) continue
    const { cards, pile } = drawCards(pileOf(next), out.length, inHands(next.private))
    // A carta nova entra no lugar da velha: a mão não dança na tela.
    const hand = secret.hand.flatMap((card) => {
      const index = out.indexOf(card)
      return index < 0 ? [card] : cards[index] === undefined ? [] : [cards[index]]
    })
    next = { ...next, ...pile, swapped: [...next.swapped, id], private: { ...next.private, [String(id)]: { hand } } }
  }
  return next
}

/** Voto válido: uma combinação da mesa que não seja a própria. */
function voteOf(state: FsqState, ctx: EngineCtx, id: number): number | null {
  const value = inputFor(ctx, state.inputKey, id)?.v
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value >= state.table.length) return null
  return state.private[String(id)]?.pos === value ? null : value
}

const isOnline = (ctx: EngineCtx, id: number | null) => ctx.players.some((player) => player.id === id && player.online)

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

/** Rodízio: o próximo online depois do último leitor. */
function nextReader(state: FsqState, ctx: EngineCtx): number | null {
  if (state.mode !== 'reader') return null
  const online = onlineRoster(ctx, state.roster)
  if (!online.length) return state.roster[0] ?? null
  const start = state.reader === null ? state.seed % state.roster.length : state.roster.indexOf(state.reader) + 1
  for (let step = 0; step < state.roster.length; step += 1) {
    const id = state.roster[(start + step) % state.roster.length]
    if (online.includes(id)) return id
  }
  return null
}

function startRound(state: FsqState, ctx: EngineCtx, round: number): FsqState {
  let next: FsqState = {
    ...state,
    phase: 'play',
    round,
    inputKey: `play-${round}`,
    deadline: answerDeadline(ctx.now, state.playSeconds),
    acted: [],
    black: blackFor(state.seed, state.packs, round),
    reader: nextReader(state, ctx),
    swapped: [],
    count: 0,
    table: [],
    rescue: false,
    result: null,
    private: Object.fromEntries(state.roster.map((id) => [String(id), { hand: state.private[String(id)]?.hand ?? [] }])),
  }
  for (const id of next.roster) {
    const { hand } = next.private[String(id)]
    if (hand.length >= HAND_SIZE) continue
    const { cards, pile } = drawCards(pileOf(next), HAND_SIZE - hand.length, inHands(next.private))
    next = { ...next, ...pile, private: { ...next.private, [String(id)]: { hand: [...hand, ...cards] } } }
  }
  return next
}

/** A jogada que está na vez `pos` do desfile. */
function comboAt(state: FsqState, pos: number): Combo {
  return Object.values(state.private).find((secret) => secret.pos === pos)?.play ?? { c: [] }
}

function closePlay(state: FsqState, ctx: EngineCtx): FsqState {
  const plays = new Map(state.roster.flatMap((id) => {
    const play = playOf(state, ctx, id)
    return play ? [[id, play] as const] : []
  }))
  const order = shuffle([...plays.keys()], seededRng(state.seed * 31 + state.round))
  const secrets = Object.fromEntries(state.roster.map((id): [string, FsqSecret] => {
    const { hand } = state.private[String(id)]
    const play = plays.get(id)
    return [String(id), play ? { hand: hand.filter((card) => !play.c.includes(card)), play, pos: order.indexOf(id) } : { hand }]
  }))
  const next: FsqState = { ...state, private: secrets, count: order.length, acted: [], table: [] }
  if (order.length < 2) {
    const table = order.length ? [comboAt(next, 0)] : []
    return openResult({ ...next, table }, ctx, order.length ? 'solo' : 'none', order.length ? [0] : [], {})
  }
  return state.mode === 'reader' ? openRead(next, ctx, 0) : openReveal(next, ctx, 1)
}

/** Votação: a TV vira a combinação número `shown` sozinha. */
function openReveal(state: FsqState, ctx: EngineCtx, shown: number): FsqState {
  return {
    ...state,
    phase: 'reveal',
    inputKey: `show-${state.round}-${shown}`,
    deadline: deadlineIn(ctx.now, revealSeconds(state.count)),
    acted: [],
    table: [...state.table, comboAt(state, shown - 1)],
  }
}

/** Leitor: `shown` combinações já viradas; ele toca para virar a próxima. */
function openRead(state: FsqState, ctx: EngineCtx, shown: number): FsqState {
  return {
    ...state,
    phase: 'read',
    inputKey: `read-${state.round}-${shown}`,
    deadline: answerDeadline(ctx.now, READ_SECONDS),
    acted: [],
    table: shown ? [...state.table, comboAt(state, shown - 1)] : [],
  }
}

function openPick(state: FsqState, ctx: EngineCtx): FsqState {
  return { ...state, phase: 'pick', inputKey: `pick-${state.round}`, deadline: answerDeadline(ctx.now, PICK_SECONDS), acted: [] }
}

function openVote(state: FsqState, ctx: EngineCtx, rescue: boolean): FsqState {
  return { ...state, phase: 'vote', inputKey: `vote-${state.round}`, deadline: answerDeadline(ctx.now, VOTE_SECONDS), acted: [], rescue }
}

/** Já passou tempo bastante de uma carta sem leitor? (Ele caiu: a TV segue sozinha.) */
function readerGone(state: FsqState, ctx: EngineCtx, seconds: number): boolean {
  if (isOnline(ctx, state.reader) || state.deadline === null) return false
  const startedAt = state.deadline - (answerDeadline(0, seconds))
  return ctx.now >= startedAt + OFFLINE_CARD_SECONDS * 1000
}

function openResult(state: FsqState, ctx: EngineCtx, how: FsqResult['how'], winners: number[], votes: Record<number, number>): FsqState {
  const rows = state.roster
    .flatMap((author): ResultRow[] => {
      const pos = state.private[String(author)]?.pos
      return pos === undefined ? [] : [{ pos, author, votes: votes[pos] ?? 0 }]
    })
    .sort((a, b) => a.pos - b.pos)
  const won = rows.filter((row) => winners.includes(row.pos))
  const best: FsqBest[] = how === 'vote' || how === 'reader'
    ? won.map((row) => ({ ...state.table[row.pos], b: state.black, author: row.author, votes: row.votes, round: state.round }))
    : []
  return {
    ...state,
    phase: 'result',
    inputKey: `result-${state.round}`,
    deadline: deadlineIn(ctx.now, how === 'none' ? EMPTY_SECONDS : RESULT_SECONDS),
    acted: [],
    result: { how, winners, rows },
    scores: addScores(state.scores, Object.fromEntries(won.map((row) => [String(row.author), 1]))),
    votes: addScores(state.votes, Object.fromEntries(rows.map((row) => [String(row.author), row.votes]))),
    // Mais votadas primeiro; sem voto (modo Leitor), ficam as mais recentes.
    best: [...best, ...state.best].sort((a, b) => b.votes - a.votes || b.round - a.round).slice(0, BEST_SIZE),
  }
}

function closeVote(state: FsqState, ctx: EngineCtx): FsqState {
  const votes: Record<number, number> = {}
  for (const id of state.roster) {
    const vote = voteOf(state, ctx, id)
    if (vote !== null) votes[vote] = (votes[vote] ?? 0) + 1
  }
  const top = Math.max(0, ...Object.values(votes))
  const winners = top ? state.table.map((_, pos) => pos).filter((pos) => votes[pos] === top) : []
  return openResult(state, ctx, top ? 'vote' : 'silent', winners, votes)
}

function isLastRound(state: FsqState): boolean {
  if (state.round >= state.totalRounds) return true
  return state.goal !== null && Math.max(0, ...Object.values(state.scores)) >= state.goal
}

function finish(state: FsqState): FsqState {
  return { ...state, phase: 'final', deadline: null, over: true, acted: [], table: [], held: [], swapped: [], result: null, private: {} }
}

/** "r8" = 8 rodadas; "p5" = 5 pontos. */
function readEnd(options: Record<string, unknown>): { totalRounds: number; goal: number | null } {
  const end = readOption<string>(options, 'end', 'r8', ['r5', 'r8', 'r12', 'p3', 'p5'])
  const value = Number(end.slice(1))
  return end[0] === 'p' ? { totalRounds: GOAL_ROUND_CAP, goal: value } : { totalRounds: value, goal: null }
}

// ---------------------------------------------------------------------------
// O motor
// ---------------------------------------------------------------------------

export const engine: HalloweenEngine<FsqState> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const packs: PackId[] = ['basico']
    if (readOption<boolean>(ctx.options, 'packStandup', false)) packs.push('standup')
    if (readOption<boolean>(ctx.options, 'packPesado', false)) packs.push('pesado')
    return {
      phase: 'opening',
      inputKey: 'opening',
      deadline: deadlineIn(ctx.now, OPENING_SECONDS),
      roster,
      over: false,
      acted: [],
      round: 0,
      ...readEnd(ctx.options),
      mode: readOption<string>(ctx.options, 'mode', 'vote', ['vote', 'reader']) as FsqMode,
      swapMax: readOption<number>(ctx.options, 'swap', 3, [0, 2, 3, HAND_SIZE]),
      playSeconds: readOption<number>(ctx.options, 'playSeconds', 60, [45, 60, 90]),
      packs,
      seed: Math.floor(ctx.rng() * 2 ** 30),
      cycle: 0,
      pos: 0,
      held: [],
      scores: emptyScores(roster),
      votes: emptyScores(roster),
      black: 0,
      reader: null,
      swapped: [],
      count: 0,
      table: [],
      rescue: false,
      result: null,
      best: [],
      private: {},
    }
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'opening':
        return timeUp(state, ctx) ? startRound(state, ctx, 1) : state
      case 'play': {
        const swapped = applySwaps(state, ctx)
        const done = swapped.roster.filter((id) => playOf(swapped, ctx, id) !== null)
        const waiting = onlineRoster(ctx, swapped.roster).filter((id) => id !== swapped.reader)
        if (timeUp(swapped, ctx) || (waiting.length > 0 && waiting.every((id) => done.includes(id)))) return closePlay(swapped, ctx)
        return withActed(swapped, done)
      }
      case 'reveal':
        if (!timeUp(state, ctx)) return state
        return state.table.length < state.count ? openReveal(state, ctx, state.table.length + 1) : openVote(state, ctx, false)
      case 'read': {
        const turned = state.reader !== null && inputFor(ctx, state.inputKey, state.reader)?.next === true
        if (!turned && !timeUp(state, ctx) && !readerGone(state, ctx, READ_SECONDS)) return state
        return state.table.length < state.count ? openRead(state, ctx, state.table.length + 1) : openPick(state, ctx)
      }
      case 'pick': {
        const chosen = state.reader === null ? null : voteOf(state, ctx, state.reader)
        if (chosen !== null) return openResult(state, ctx, 'reader', [chosen], {})
        return timeUp(state, ctx) || readerGone(state, ctx, PICK_SECONDS) ? openVote(state, ctx, true) : state
      }
      case 'vote': {
        const done = state.roster.filter((id) => voteOf(state, ctx, id) !== null)
        const everyone = allOnlineActed(ctx, state.inputKey, state.roster) && onlineRoster(ctx, state.roster).every((id) => done.includes(id))
        return timeUp(state, ctx) || everyone ? closeVote(state, ctx) : withActed(state, done)
      }
      case 'result':
        if (!timeUp(state, ctx)) return state
        if (isLastRound(state)) return finish(state)
        return { ...state, phase: 'scores', inputKey: `scores-${state.round}`, deadline: deadlineIn(ctx.now, SCORES_SECONDS) }
      case 'scores':
        return timeUp(state, ctx) ? startRound(state, ctx, state.round + 1) : state
      default:
        return state
    }
  },

  bot(state, playerId, ctx) {
    const secret = state.private[String(playerId)]
    switch (state.phase) {
      case 'play': {
        if (playerId === state.reader || !secret) return null
        // De vez em quando o bot só troca carta e perde a hora, como gente.
        if (state.swapMax && ctx.rng() < 0.05) return { _slot: SWAP_SLOT, c: sample(secret.hand, state.swapMax, ctx.rng) }
        const cards = sample(secret.hand, pickOf(state.black), ctx.rng)
        return cards.some(isWild) ? { p: cards, w: cards.map((card) => (isWild(card) ? 'uma carta escrita à mão' : '')) } : { p: cards }
      }
      case 'read':
        return playerId === state.reader ? { next: true } : null
      case 'pick':
        return playerId === state.reader ? { v: Math.floor(ctx.rng() * state.table.length) } : null
      case 'vote': {
        const options = state.table.map((_, pos) => pos).filter((pos) => pos !== secret?.pos)
        return options.length ? { v: sample(options, 1, ctx.rng)[0] } : null
      }
      default:
        return null
    }
  },
}

// ---------------------------------------------------------------------------
// Classificação
// ---------------------------------------------------------------------------

export type FsqRank = { id: number; score: number; votes: number; place: number }

/** Pontos primeiro, votos recebidos no desempate; empate total divide a posição. */
export function standings(state: Pick<FsqState, 'scores' | 'votes' | 'roster'>): FsqRank[] {
  const list = state.roster
    .map((id) => ({ id, score: state.scores[String(id)] ?? 0, votes: state.votes[String(id)] ?? 0 }))
    .sort((a, b) => b.score - a.score || b.votes - a.votes || state.roster.indexOf(a.id) - state.roster.indexOf(b.id))
  return list.map((entry) => ({
    ...entry,
    place: list.findIndex((other) => other.score === entry.score && other.votes === entry.votes) + 1,
  }))
}

export function champions(state: Pick<FsqState, 'scores' | 'votes' | 'roster'>): number[] {
  return standings(state).filter((entry) => entry.place === 1 && entry.score > 0).map((entry) => entry.id)
}
