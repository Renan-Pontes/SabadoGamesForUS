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
  sample,
  shuffle,
  tally,
  timeUp,
  topIds,
  withActed,
  type RankEntry,
  type TallyEntry,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { BOT_MESSAGES, BOT_REPLIES, GROUPS, TOPICS, guessPool } from './content'

/**
 * 💬 Intruso no Grupo — a TV é um grupo de conversa.
 *
 * Todos recebem o assunto da rodada, menos o intruso, que só recebe a
 * categoria. Duas levas de mensagens (na segunda dá para responder ao que se
 * leu), um papo curto e a enquete "quem sai do grupo?".
 *
 *   write 1 (45 s) ─► chat 1 ─► write 2 (45 s) ─► chat 2 ─► talk (30/45/75 s)
 *     ─► vote (30 s) ─► verdict (11 s) ─┬─ removeu intruso ─► guess (25 s) ─┐
 *                                       └─ inocente ou empate ──────────────┴► result (14 s)
 *     ─► scores (7 s) ─► próxima rodada   └── na última ──► final (over)
 *
 * Rodadas malucas (opção; da 2ª em diante, cada tipo no máximo uma vez):
 * dois intrusos (6+ pessoas), todo mundo intruso e ninguém intruso. A sala só
 * descobre no `result`.
 *
 * O assunto e os intrusos moram só no `private` (o de cada um na sua carta; o
 * da rodada em `private._mesa`) até o `result`. As mensagens entram todas
 * juntas no `chat`, em ordem sorteada: ninguém ganha nada esperando para ler.
 */

export const WRITE_SECONDS = 45
export const VOTE_SECONDS = 30
export const VERDICT_SECONDS = 11
export const GUESS_SECONDS = 25
export const RESULT_SECONDS = 14
export const SCORES_SECONDS = 7

export const ROUND_CHOICES = [2, 3, 4, 6] as const
export const DEFAULT_ROUNDS = 3
export const TALK_CHOICES = [30, 45, 75] as const
export const DEFAULT_TALK_SECONDS = 45
/** Chance de rodada maluca, por rodada, da segunda em diante. */
export const CHAOS_CHANCE = 0.22
/** Dois intrusos só com mesa cheia o bastante. */
export const TWO_MIN_PLAYERS = 6

/** Removeram o intruso (e ele não adivinhou): cada um da mesa ganha isto... */
export const GROUP_POINTS = 1
/** ...e quem votou num intruso ganha mais isto (mesmo se ele adivinhar depois). */
export const SHARP_POINTS = 1
/** Intruso removido que adivinhou o assunto: rouba os pontos da mesa. */
export const STEAL_POINTS = 2
/** Intruso que ficou no grupo. */
export const ESCAPE_POINTS = 3
/** Rodada maluca: consolo de quem foi removido à toa. */
export const CONSOLATION_POINTS = 2
/** Sem intruso e sem remoção: a mesa acertou em não remover ninguém. */
export const PEACE_POINTS = 1

export const MESSAGE_MAX = 60
export const MESA_KEY = '_mesa'

export type Phase = 'write' | 'chat' | 'talk' | 'vote' | 'verdict' | 'guess' | 'result' | 'scores' | 'final'
export type RoundKind = 'normal' | 'two' | 'everyone' | 'nobody'
export type Wave = 1 | 2

/** A carta de cada um. O intruso só tem a categoria. */
export type InCard = { intruder: boolean; category: string; categoryIcon: string; topic: string | null; icon: string | null }

/** O segredo da rodada. */
export type InMesa = {
  topics: number[]
  groups: number[]
  kind: RoundKind
  topic: number
  intruders: number[]
}

/** Uma mensagem na conversa. `text` null = visualizou e não respondeu. */
export type Message = { by: number; wave: Wave; text: string | null; to: number | null }

export type Verdict = {
  votes: Record<string, number>
  tally: TallyEntry[]
  top: number[]
  /** O mais votado sem empate (null = ninguém sai do grupo). */
  removed: number | null
  /** O removido era intruso? */
  guilty: boolean
}

export type InResult = {
  kind: RoundKind
  topic: string
  icon: string
  category: string
  intruders: number[]
  removed: number | null
  /** O removido era intruso. */
  caught: boolean
  /** O chute do intruso removido (null = não chutou ou não teve chance). */
  guess: string | null
  stole: boolean
  /** Quem votou num intruso. */
  sharp: number[]
  gains: Record<string, number>
}

export type HistoryEntry = { round: number; kind: RoundKind; topic: string; icon: string; intruders: number[]; removed: number | null; stole: boolean; sharp: number[] }

export type State = BaseState & {
  phase: Phase
  round: number
  totalRounds: number
  talkMs: number
  chaosOn: boolean
  /** Qual leva de mensagens está rolando. */
  wave: Wave
  /** Grupo da rodada (posição em GROUPS). */
  group: number
  /** Número sorteado por rodada: varia piadas e falas sem sortear na tela. */
  flavor: number
  messages: Message[]
  acted: number[]
  scores: Record<string, number>
  verdict: Verdict | null
  /** Opções do chute (nomes dos assuntos), só na fase `guess`. */
  options: string[]
  result: InResult | null
  history: HistoryEntry[]
  private: Record<string, InCard | InMesa>
}

/** Fases em que os celulares respondem (o prazo tem a folga de 2 s). */
export const ANSWER_PHASES: readonly Phase[] = ['write', 'vote', 'guess']

export const keys = {
  write: (round: number, wave: Wave) => `write-${round}-${wave}`,
  chat: (round: number, wave: Wave) => `chat-${round}-${wave}`,
  phase: (phase: Phase, round: number) => `${phase}-${round}`,
}

// ---------------------------------------------------------------------------
// Leituras e regras puras
// ---------------------------------------------------------------------------

/** Ritmo da conversa na TV: quanto maior a mesa, mais rápido pipoca. */
export function chatPace(count: number): { lead: number; step: number; tail: number } {
  return { lead: 1200, step: count <= 6 ? 2400 : count <= 10 ? 2000 : 1600, tail: 3500 }
}

export function chatMs(count: number): number {
  const { lead, step, tail } = chatPace(count)
  return lead + step * count + tail
}

/** Duração cheia de cada fase em ms (sem a folga). */
export function phaseTotalMs(state: Pick<State, 'phase' | 'talkMs' | 'roster'>): number {
  switch (state.phase) {
    case 'write':
      return WRITE_SECONDS * 1000
    case 'chat':
      return chatMs(state.roster.length)
    case 'talk':
      return state.talkMs
    case 'vote':
      return VOTE_SECONDS * 1000
    case 'verdict':
      return VERDICT_SECONDS * 1000
    case 'guess':
      return GUESS_SECONDS * 1000
    case 'result':
      return RESULT_SECONDS * 1000
    case 'scores':
      return SCORES_SECONDS * 1000
    default:
      return 0
  }
}

export function asCard(value: unknown): InCard | null {
  if (!value || typeof value !== 'object' || !('intruder' in value)) return null
  return value as InCard
}

const EMPTY_MESA: InMesa = { topics: [0], groups: [0], kind: 'normal', topic: 0, intruders: [] }

export function mesaOf(state: State): InMesa {
  const mesa = state.private?.[MESA_KEY]
  return mesa && 'intruders' in mesa ? mesa : EMPTY_MESA
}

/** Mensagem limpa, no máximo MESSAGE_MAX letras (null = vazia). */
export function cleanMessage(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const text = raw.replace(/\s+/g, ' ').trim().slice(0, MESSAGE_MAX).trim()
  return text || null
}

function allOnlineIn(ctx: EngineCtx, roster: readonly number[], ids: readonly number[]) {
  const online = onlineRoster(ctx, roster)
  return online.length > 0 && online.every((id) => ids.includes(id))
}

export function collectVotes(state: State, ctx: EngineCtx): Record<string, number> {
  const votes: Record<string, number> = {}
  for (const voter of state.roster) {
    const target = inputFor(ctx, state.inputKey, voter)?.vote
    if (typeof target === 'number' && target !== voter && state.roster.includes(target)) votes[String(voter)] = target
  }
  return votes
}

/**
 * Pontos da rodada.
 * - Removeram um intruso: cada um da mesa +1 e quem votou num intruso +1.
 * - Removido, mas adivinhou o assunto: ele leva +2 e a mesa perde o +1 geral.
 * - Intruso que continuou no grupo: +3.
 * - Malucas: todo mundo intruso → o removido leva +2 (e +2 se adivinhar);
 *   ninguém intruso → o removido leva +2, ou a mesa toda +1 se ninguém saiu.
 */
export function scoreRound(input: {
  roster: readonly number[]
  kind: RoundKind
  intruders: readonly number[]
  votes: Record<string, number>
  removed: number | null
  stole: boolean
}): { gains: Record<string, number>; sharp: number[]; caught: boolean } {
  const { roster, kind, intruders, votes, removed, stole } = input
  const gains: Record<string, number> = {}
  const give = (id: number, points: number) => {
    gains[String(id)] = (gains[String(id)] ?? 0) + points
  }
  const caught = removed !== null && intruders.includes(removed)
  if (kind === 'everyone') {
    if (removed !== null) give(removed, CONSOLATION_POINTS + (stole ? STEAL_POINTS : 0))
    return { gains, sharp: [], caught }
  }
  if (kind === 'nobody') {
    if (removed !== null) give(removed, CONSOLATION_POINTS)
    else for (const id of roster) give(id, PEACE_POINTS)
    return { gains, sharp: [], caught: false }
  }
  const group = roster.filter((id) => !intruders.includes(id))
  const sharp = group.filter((id) => intruders.includes(votes[String(id)]))
  if (caught) {
    if (!stole) for (const id of group) give(id, GROUP_POINTS)
    for (const id of sharp) give(id, SHARP_POINTS)
    if (stole && removed !== null) give(removed, STEAL_POINTS)
  }
  for (const id of intruders) if (id !== removed) give(id, ESCAPE_POINTS)
  return { gains, sharp, caught }
}

// ---------------------------------------------------------------------------
// Transições
// ---------------------------------------------------------------------------

/** Escolhe intrusos entre quem está online e foi intruso menos vezes. */
function pickIntruders(state: State, ctx: EngineCtx, count: number): number[] {
  const online = onlineRoster(ctx, state.roster)
  const pool = online.length ? online : state.roster
  const times = (id: number) => state.history.filter((entry) => entry.kind !== 'everyone' && entry.intruders.includes(id)).length
  // Embaralha e depois ordena por quem foi menos: o sort é estável.
  return shuffle(pool, ctx.rng)
    .sort((a, b) => times(a) - times(b))
    .slice(0, count)
}

function startRound(state: State, ctx: EngineCtx, round: number, topics: number[], groups: number[]): State {
  const topicId = topics[(round - 1) % topics.length]
  const topic = TOPICS[topicId]
  const kinds: RoundKind[] = state.roster.length >= TWO_MIN_PLAYERS ? ['two', 'everyone', 'nobody'] : ['everyone', 'nobody']
  const used = state.history.map((entry) => entry.kind)
  const kind = chaosRoll<RoundKind>(ctx.rng, round, state.chaosOn, used, { chance: CHAOS_CHANCE, kinds }) ?? 'normal'
  const intruders = kind === 'everyone' ? [...state.roster] : kind === 'nobody' ? [] : pickIntruders(state, ctx, kind === 'two' ? 2 : 1)

  const secrets: State['private'] = {}
  for (const id of state.roster) {
    const intruder = intruders.includes(id)
    secrets[String(id)] = {
      intruder,
      category: topic.category,
      categoryIcon: topic.categoryIcon,
      topic: intruder ? null : topic.name,
      icon: intruder ? null : topic.icon,
    }
  }
  secrets[MESA_KEY] = { topics, groups, kind, topic: topicId, intruders }

  return {
    ...state,
    phase: 'write',
    round,
    wave: 1,
    group: groups[(round - 1) % groups.length],
    flavor: randomInt(ctx.rng, 0, 9999),
    inputKey: keys.write(round, 1),
    deadline: answerDeadline(ctx.now, WRITE_SECONDS),
    messages: [],
    acted: [],
    verdict: null,
    options: [],
    result: null,
    private: secrets,
  }
}

function stepWrite(state: State, ctx: EngineCtx): State {
  const sent = new Map<number, Message>()
  for (const id of state.roster) {
    const input = inputFor(ctx, state.inputKey, id)
    const text = cleanMessage(input?.msg)
    if (!text) continue
    const to = input?.to
    const quotes = state.wave === 2 && typeof to === 'number' && to !== id && state.messages.some((m) => m.by === to && m.text !== null)
    sent.set(id, { by: id, wave: state.wave, text, to: quotes ? to : null })
  }
  const acted = state.roster.filter((id) => sent.has(id))
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, acted)) return withActed(state, acted)
  const silent: Message[] = state.roster.filter((id) => !sent.has(id)).map((id) => ({ by: id, wave: state.wave, text: null, to: null }))
  return {
    ...state,
    phase: 'chat',
    inputKey: keys.chat(state.round, state.wave),
    deadline: ctx.now + chatMs(state.roster.length),
    messages: [...state.messages, ...shuffle([...sent.values()], ctx.rng), ...silent],
    acted: [],
  }
}

function afterChat(state: State, ctx: EngineCtx): State {
  if (state.wave === 1) {
    return { ...state, phase: 'write', wave: 2, inputKey: keys.write(state.round, 2), deadline: answerDeadline(ctx.now, WRITE_SECONDS), acted: [] }
  }
  return { ...state, phase: 'talk', inputKey: keys.phase('talk', state.round), deadline: ctx.now + state.talkMs, acted: [] }
}

function stepTalk(state: State, ctx: EngineCtx): State {
  const ready = state.roster.filter((id) => inputFor(ctx, state.inputKey, id)?.ready === true)
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, ready)) return withActed(state, ready)
  return { ...state, phase: 'vote', inputKey: keys.phase('vote', state.round), deadline: answerDeadline(ctx.now, VOTE_SECONDS), acted: [] }
}

function stepVote(state: State, ctx: EngineCtx): State {
  const votes = collectVotes(state, ctx)
  const acted = state.roster.filter((id) => String(id) in votes)
  if (!timeUp(state, ctx) && !allOnlineIn(ctx, state.roster, acted)) return withActed(state, acted)
  const entries = tally(votes)
  const top = topIds(entries)
  const removed = top.length === 1 ? top[0] : null
  return {
    ...state,
    phase: 'verdict',
    inputKey: keys.phase('verdict', state.round),
    deadline: deadlineIn(ctx.now, VERDICT_SECONDS),
    acted,
    verdict: { votes, tally: entries, top, removed, guilty: removed !== null && mesaOf(state).intruders.includes(removed) },
  }
}

function afterVerdict(state: State, ctx: EngineCtx): State {
  if (!state.verdict?.guilty) return finishRound(state, ctx, null)
  const names = guessPool(mesaOf(state).topic).map((topic) => topic.name)
  return {
    ...state,
    phase: 'guess',
    inputKey: keys.phase('guess', state.round),
    deadline: answerDeadline(ctx.now, GUESS_SECONDS),
    options: shuffle(names, ctx.rng),
    acted: [],
  }
}

function stepGuess(state: State, ctx: EngineCtx): State {
  const removed = state.verdict?.removed ?? null
  const raw = removed === null ? undefined : inputFor(ctx, state.inputKey, removed)?.guess
  const guess = typeof raw === 'string' && state.options.includes(raw) ? raw : null
  // O intruso caiu da internet: não faz a sala esperar por ele.
  const gone = removed === null || !onlineRoster(ctx, [removed]).length
  if (guess === null && !gone && !timeUp(state, ctx)) return state
  return finishRound(state, ctx, guess)
}

function finishRound(state: State, ctx: EngineCtx, guess: string | null): State {
  const mesa = mesaOf(state)
  const topic = TOPICS[mesa.topic] ?? TOPICS[0]
  const votes = state.verdict?.votes ?? {}
  const removed = state.verdict?.removed ?? null
  const stole = guess !== null && guess === topic.name
  const { gains, sharp, caught } = scoreRound({ roster: state.roster, kind: mesa.kind, intruders: mesa.intruders, votes, removed, stole })
  const base = { kind: mesa.kind, topic: topic.name, icon: topic.icon, intruders: mesa.intruders, removed, stole, sharp }
  return {
    ...state,
    phase: 'result',
    inputKey: keys.phase('result', state.round),
    deadline: deadlineIn(ctx.now, RESULT_SECONDS),
    acted: [],
    result: { ...base, category: topic.category, caught, guess, gains },
    scores: addScores(state.scores, gains),
    history: [...state.history, { round: state.round, ...base }],
  }
}

/** Um assunto por rodada, de categorias diferentes enquanto der. */
export function drawTopics(count: number, rng: () => number): number[] {
  const picked: number[] = []
  const seen = new Set<string>()
  const deck = shuffle(TOPICS, rng)
  for (const topic of deck) {
    if (picked.length >= count) break
    if (seen.has(topic.category)) continue
    seen.add(topic.category)
    picked.push(topic.id)
  }
  return picked
}

export const engine: HalloweenEngine<State> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const totalRounds = readOption<number>(ctx.options, 'rounds', DEFAULT_ROUNDS, ROUND_CHOICES)
    const blank: State = {
      phase: 'write',
      inputKey: '',
      deadline: null,
      roster,
      over: false,
      round: 0,
      totalRounds,
      talkMs: readOption<number>(ctx.options, 'talkSeconds', DEFAULT_TALK_SECONDS, TALK_CHOICES) * 1000,
      chaosOn: readOption<boolean>(ctx.options, 'chaos', true),
      wave: 1,
      group: 0,
      flavor: 0,
      messages: [],
      acted: [],
      scores: emptyScores(roster),
      verdict: null,
      options: [],
      result: null,
      history: [],
      private: {},
    }
    const groups = sample(
      GROUPS.map((_, index) => index),
      totalRounds,
      ctx.rng,
    )
    return startRound(blank, ctx, 1, drawTopics(totalRounds, ctx.rng), groups)
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'write':
        return stepWrite(state, ctx)
      case 'chat':
        return timeUp(state, ctx) ? afterChat(state, ctx) : state
      case 'talk':
        return stepTalk(state, ctx)
      case 'vote':
        return stepVote(state, ctx)
      case 'verdict':
        return timeUp(state, ctx) ? afterVerdict(state, ctx) : state
      case 'guess':
        return stepGuess(state, ctx)
      case 'result':
        if (!timeUp(state, ctx)) return state
        if (state.round >= state.totalRounds) return { ...state, phase: 'final', over: true, deadline: null, acted: [] }
        return { ...state, phase: 'scores', inputKey: keys.phase('scores', state.round), deadline: deadlineIn(ctx.now, SCORES_SECONDS) }
      case 'scores': {
        if (!timeUp(state, ctx)) return state
        const mesa = mesaOf(state)
        return startRound(state, ctx, state.round + 1, mesa.topics, mesa.groups)
      }
      default:
        return state
    }
  },

  bot(state, playerId, ctx) {
    if (state.over || !state.roster.includes(playerId)) return null
    switch (state.phase) {
      case 'write': {
        // De vez em quando alguém só visualiza.
        if (ctx.rng() < 0.06) return null
        if (state.wave === 1) return { msg: pick(BOT_MESSAGES, ctx.rng) }
        const others = state.messages.filter((m) => m.by !== playerId && m.text !== null)
        const to = others.length && ctx.rng() < 0.6 ? pick(others, ctx.rng).by : null
        return { msg: pick(BOT_REPLIES, ctx.rng), to }
      }
      case 'talk':
        return ctx.rng() < 700 / Math.max(1000, state.talkMs) ? { ready: true } : null
      case 'vote': {
        const others = state.roster.filter((id) => id !== playerId)
        if (!others.length) return null
        const targets = mesaOf(state).intruders.filter((id) => id !== playerId)
        return { vote: targets.length && ctx.rng() < 0.45 ? pick(targets, ctx.rng) : pick(others, ctx.rng) }
      }
      case 'guess':
        return state.verdict?.removed === playerId && state.options.length ? { guess: pick(state.options, ctx.rng) } : null
      default:
        return null
    }
  },
}

// ---------------------------------------------------------------------------
// Prêmios do fim
// ---------------------------------------------------------------------------

export type InAwards = {
  ranking: RankEntry[]
  champions: number[]
  topScore: number
  /** Quem mais escapou ou roubou sendo intruso. */
  infiltrated: number[]
  escapes: number
  /** Quem mais votou certo. */
  detectives: number[]
  hits: number
}

function leaders(roster: readonly number[], count: (id: number) => number) {
  const best = Math.max(0, ...roster.map(count))
  return { ids: best > 0 ? roster.filter((id) => count(id) === best) : [], best }
}

export function finalAwards(state: Pick<State, 'scores' | 'roster' | 'history'>): InAwards {
  const order = ranking(state.scores, state.roster)
  const topScore = order[0]?.score ?? 0
  const real = state.history.filter((entry) => entry.kind === 'normal' || entry.kind === 'two')
  const slick = leaders(state.roster, (id) => real.filter((entry) => entry.intruders.includes(id) && (entry.removed !== id || entry.stole)).length)
  const sharp = leaders(state.roster, (id) => real.filter((entry) => entry.sharp.includes(id)).length)
  return {
    ranking: order,
    champions: topScore > 0 ? order.filter((entry) => entry.score === topScore).map((entry) => entry.id) : [],
    topScore,
    infiltrated: slick.ids,
    escapes: slick.best,
    detectives: sharp.ids,
    hits: sharp.best,
  }
}
