import {
  allOnlineActed,
  answerDeadline,
  deadlineIn,
  inputFor,
  onlineRoster,
  pick,
  readOption,
  refreshActed,
  sameIds,
  shuffle,
  timeUp,
  withActed,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { makeClue, suspicion, type Clue, type PublicFacts } from './clues'

/**
 * Motor da "Cidade Dorme" (Virada 2027).
 *
 * Festa de réveillon numa casa de praia. A cada hora a luz cai: no escuro, os
 * PENETRAS fazem um convidado capotar de sono. A luz volta, a TV dá uma pista
 * verdadeira, a turma conversa e expulsa alguém. Os convidados vencem tirando
 * todos os penetras antes da meia-noite; se sobrar um, os penetras vencem.
 *
 * Ninguém fica de fora: quem dormiu (ou foi expulso à toa) vira SONÂMBULO —
 * escolhe de quem a próxima pista vai falar, murmura um nome na conversa e
 * vale meio voto. Penetra expulso continua ajudando os comparsas no escuro.
 *
 * Fases: roles → [ night → morning → clue → day → vote → (runoff) → verdict ] → end
 */

export type Role = 'crasher' | 'gossip' | 'coffee' | 'guest'

export type Phase = 'roles' | 'night' | 'morning' | 'clue' | 'day' | 'vote' | 'runoff' | 'verdict' | 'end'

/** Quem saiu da festa: dormiu no sofá ou foi expulso pelo voto. */
export type Out = { id: number; round: number; how: 'sleep' | 'vote'; role: Role; flavor: number }

/** O que se viu quando a luz voltou. */
export type News = {
  round: number
  /** scare = 1ª hora, só cochilou · slept = dormiu · saved = o café salvou · quiet = nada · duel = só restava um convidado. */
  kind: 'scare' | 'slept' | 'saved' | 'quiet' | 'duel'
  id: number | null
  flavor: number
}

/** `halves` = votos em metades (acordado vale 2, sonâmbulo vale 1). */
export type VoteEntry = { id: number; halves: number; voters: number[] }

export type Verdict = {
  out: number | null
  role: Role | null
  /** Como resolveu: no voto, no desempate, na garrafa (empatou de novo) ou ninguém votou. */
  how: 'votes' | 'runoff' | 'bottle' | 'none'
  tally: VoteEntry[]
  flavor: number
}

export type Ballot = { round: number; runoff: boolean; votes: Record<string, number> }

export type RoundLog = { round: number; news: News['kind']; who: number | null; out: number | null; caught: boolean }

export type EndReason =
  /** Todos os penetras expulsos. */
  | 'caught'
  /** Deu meia-noite com penetra na festa. */
  | 'midnight'
  /** Todo convidado dormiu ou foi embora. */
  | 'asleep'
  /** Mais penetras do que votações: não dá mais tempo. */
  | 'relegated'

export type AwardKey = 'nose' | 'framed' | 'sleeper' | 'ninja' | 'coffee' | 'thumb'
export type Award = { key: AwardKey; ids: number[]; value: number }

export type Final = {
  winner: 'party' | 'crashers'
  reason: EndReason
  roles: Record<string, Role>
  awards: Award[]
}

export type Secret = {
  role: Role
  /** Penetra: todos os penetras da festa. */
  team?: number[]
  /** Penetra: quem cada comparsa escolheu neste apagão (ao vivo). */
  picks?: Record<string, number>
  /** Fofoqueira: o que já descobriu. */
  gossip?: { round: number; target: number; crasher: boolean }[]
  /** Tia do Café: quem já tomou café. */
  coffee?: { round: number; target: number; saved: boolean }[]
  /** Convidado: palpites no escuro (valem para o prêmio de melhor faro). */
  hunches?: { round: number; target: number }[]
}

export type State = BaseState & {
  phase: Phase
  /** Quando a fase começou (ms do servidor). */
  since: number
  round: number
  totalRounds: number
  acted: number[]
  talkSeconds: number
  /** Acordados e dentro da festa, na ordem do roster. */
  awake: number[]
  out: Out[]
  /** Penetras que ainda estão na festa (público: o papel de quem sai é revelado). */
  crashersLeft: number
  /** Já provou que é convidado (cochilou na 1ª hora) e segue acordado. */
  cleared: number[]
  news: News | null
  /** Todas as pistas; a de agora é a última com `round` igual ao da partida. */
  clues: Clue[]
  /** O nome mais cochichado pelos convidados no último apagão. */
  buzz: { id: number; count: number } | null
  /** Conversa: { sonâmbulo: nome que ele murmurou }. */
  murmurs: Record<string, number>
  ballots: Ballot[]
  /** Desempate: só dá para votar nestes. */
  tied: number[]
  verdict: Verdict | null
  log: RoundLog[]
  final: Final | null
  private: Record<string, Secret>
}

export const ROLES_SECONDS = 30
export const NIGHT_SECONDS = 22
/** O apagão nunca é instantâneo: dá clima e esconde quem respondeu por último. */
export const NIGHT_MIN_MS = 7000
export const MORNING_SECONDS = 8
export const CLUE_SECONDS = 8
export const VOTE_SECONDS = 20
export const RUNOFF_SECONDS = 12
export const VERDICT_SECONDS = 11
export const TALK_CHOICES = [60, 75, 90, 120] as const
export const TALK_DEFAULT = 75

/**
 * Quantos de cada papel para uma mesa de `n`. Os dois números daqui (penetras
 * e horas) são o equilíbrio do jogo — medido em balance.test.ts.
 */
export function roleCounts(n: number): Record<Role, number> {
  const crasher = n <= 8 ? 2 : 3
  return { crasher, gossip: 1, coffee: 1, guest: Math.max(0, n - crasher - 2) }
}

/** Quantas horas (rodadas) até a meia-noite: a festa começa às 21h ou às 19h. */
export function roundsFor(n: number): number {
  return n <= 8 ? 3 : 5
}

/**
 * Quanto a pista aperta: chance do principal suspeito depois dela. Sobe com
 * as horas — no começo é assunto, no fim é quase uma acusação.
 */
export function clueAim(round: number): number {
  return Math.min(0.8, 0.35 + 0.12 * (round - 1))
}

// ---------------------------------------------------------------------------
// Consultas (as telas também usam)
// ---------------------------------------------------------------------------

export function isOut(state: State, id: number): boolean {
  return !state.awake.includes(id)
}

/** Sonâmbulos: quem saiu e não era penetra. Votam (meio voto) e sonham. */
export function dreamersOf(state: State): number[] {
  return state.out.filter((entry) => entry.role !== 'crasher').map((entry) => entry.id)
}

export function caughtOf(state: State): number[] {
  return state.out.filter((entry) => entry.role === 'crasher').map((entry) => entry.id)
}

export function publicFacts(state: State): PublicFacts {
  return { awake: state.awake, cleared: state.cleared, caught: caughtOf(state), left: state.crashersLeft, clues: state.clues }
}

export function clueOf(state: State): Clue | null {
  const last = state.clues.at(-1)
  return last && last.round === state.round ? last : null
}

/** Quem pode votar agora: acordados e sonâmbulos. */
export function votersOf(state: State): number[] {
  const dreamers = dreamersOf(state)
  return state.roster.filter((id) => state.awake.includes(id) || dreamers.includes(id))
}

/** Em quem dá para votar: os acordados ou, no desempate, só os empatados. */
export function candidatesOf(state: State): number[] {
  return state.phase === 'runoff' ? state.tied : state.awake
}

/** A Tia não serve café para a mesma pessoa duas vezes seguidas. */
export function lastCoffee(secret: Secret | null | undefined, round: number): number | null {
  return secret?.coffee?.find((cup) => cup.round === round - 1)?.target ?? null
}

/** Quem este jogador pode escolher no escuro. */
export function nightTargets(state: State, id: number, secret: Secret | null | undefined): number[] {
  const skip = secret?.role === 'coffee' && !isOut(state, id) ? lastCoffee(secret, state.round) : null
  const team = secret?.role === 'crasher' ? (secret.team ?? []) : []
  return state.awake.filter((other) => other !== id && other !== skip && !team.includes(other))
}

/** Soma os votos em metades: acordado = 2, sonâmbulo = 1. Do mais votado ao menos. */
export function tallyVotes(state: State, votes: Record<string, number>): VoteEntry[] {
  const byTarget = new Map<number, VoteEntry>()
  for (const [voter, target] of Object.entries(votes)) {
    const id = Number(voter)
    const entry = byTarget.get(target) ?? { id: target, halves: 0, voters: [] }
    entry.halves += state.awake.includes(id) ? 2 : 1
    entry.voters.push(id)
    byTarget.set(target, entry)
  }
  return [...byTarget.values()].sort((a, b) => b.halves - a.halves || a.id - b.id)
}

function leaders(tally: readonly VoteEntry[]): number[] {
  return tally.filter((entry) => entry.halves === tally[0].halves).map((entry) => entry.id)
}

// ---------------------------------------------------------------------------
// Começo
// ---------------------------------------------------------------------------

export function freshSecret(role: Role, team: number[]): Secret {
  switch (role) {
    case 'crasher':
      return { role, team, picks: {} }
    case 'gossip':
      return { role, gossip: [] }
    case 'coffee':
      return { role, coffee: [] }
    case 'guest':
      return { role, hunches: [] }
  }
}

function init(ctx: EngineCtx): State {
  const roster = onlineRoster(ctx)
  const counts = roleCounts(roster.length)
  const deck = shuffle(
    (['crasher', 'gossip', 'coffee', 'guest'] as const).flatMap((role) => Array.from({ length: counts[role] }, () => role)),
    ctx.rng,
  )
  const role = (index: number): Role => deck[index] ?? 'guest'
  const team = roster.filter((_, index) => role(index) === 'crasher')
  return {
    phase: 'roles',
    inputKey: 'roles',
    deadline: answerDeadline(ctx.now, ROLES_SECONDS),
    since: ctx.now,
    round: 1,
    totalRounds: roundsFor(roster.length),
    roster,
    acted: [],
    over: false,
    talkSeconds: readOption<number>(ctx.options, 'talkSeconds', TALK_DEFAULT, TALK_CHOICES),
    awake: [...roster],
    out: [],
    crashersLeft: team.length,
    cleared: [],
    news: null,
    clues: [],
    buzz: null,
    murmurs: {},
    ballots: [],
    tied: [],
    verdict: null,
    log: [],
    final: null,
    private: Object.fromEntries(roster.map((id, index) => [String(id), freshSecret(role(index), team)])),
  }
}

// ---------------------------------------------------------------------------
// Passagem das fases
// ---------------------------------------------------------------------------

function enter(state: State, ctx: EngineCtx, phase: Phase, seconds: number, answers: boolean, patch: Partial<State> = {}): State {
  return {
    ...state,
    ...patch,
    phase,
    inputKey: `${phase}-${patch.round ?? state.round}`,
    deadline: answers ? answerDeadline(ctx.now, seconds) : deadlineIn(ctx.now, seconds),
    since: ctx.now,
    acted: [],
  }
}

function startNight(state: State, ctx: EngineCtx, round: number): State {
  const secrets = Object.fromEntries(
    Object.entries(state.private).map(([id, secret]) => [id, secret.role === 'crasher' ? { ...secret, picks: {} } : secret]),
  )
  return enter(state, ctx, 'night', NIGHT_SECONDS, true, {
    round,
    news: null,
    buzz: null,
    murmurs: {},
    tied: [],
    verdict: null,
    private: secrets,
  })
}

/** Escolhas válidas do apagão: { jogador: alvo }. */
function nightPicks(state: State, ctx: EngineCtx): Record<number, number> {
  const picks: Record<number, number> = {}
  for (const id of state.roster) {
    const target = inputFor(ctx, state.inputKey, id)?.target
    if (typeof target === 'number' && nightTargets(state, id, state.private[String(id)]).includes(target)) picks[id] = target
  }
  return picks
}

/** Comparsas veem ao vivo quem cada um escolheu — devolve o mesmo estado se nada mudou. */
function sharePicks(state: State, picks: Record<number, number>): State {
  const team = state.roster.filter((id) => state.private[String(id)].role === 'crasher')
  const mine = Object.fromEntries(team.filter((id) => picks[id] !== undefined).map((id) => [String(id), picks[id]]))
  const old = state.private[String(team[0])]?.picks ?? {}
  if (JSON.stringify(old) === JSON.stringify(mine)) return state
  const secrets = { ...state.private }
  for (const id of team) secrets[String(id)] = { ...secrets[String(id)], picks: mine }
  return { ...state, private: secrets }
}

/** O mais escolhido (empate no sorteio), ou null se ninguém escolheu. */
function plurality(targets: readonly number[], rng: () => number): number | null {
  if (!targets.length) return null
  const count = (id: number) => targets.filter((target) => target === id).length
  const best = Math.max(...targets.map(count))
  return pick([...new Set(targets)].filter((id) => count(id) === best), rng)
}

/** A luz volta: resolve o escuro, escolhe a pista e conta o que aconteceu. */
function resolveNight(state: State, ctx: EngineCtx): State {
  const picks = nightPicks(state, ctx)
  const roleOf = (id: number) => state.private[String(id)].role
  const { round } = state
  const guestsAwake = state.awake.filter((id) => roleOf(id) !== 'crasher')
  const of = (role: Role) => state.awake.find((id) => roleOf(id) === role && picks[id] !== undefined)

  const target = plurality(state.roster.filter((id) => roleOf(id) === 'crasher' && picks[id] !== undefined).map((id) => picks[id]), ctx.rng)
  const auntie = of('coffee')
  const saved = target !== null && auntie !== undefined && picks[auntie] === target
  const kind: News['kind'] =
    target === null ? 'quiet' : round === 1 ? 'scare' : guestsAwake.length <= 1 ? 'duel' : saved ? 'saved' : 'slept'
  const flavor = Math.floor(ctx.rng() * 1000)
  const news: News = { round, kind, id: kind === 'slept' || kind === 'scare' ? target : null, flavor }

  // Cada segredo guarda o que o dono descobriu.
  const secrets = { ...state.private }
  for (const id of state.awake) {
    const chosen = picks[id]
    if (chosen === undefined) continue
    const secret = secrets[String(id)]
    if (secret.role === 'gossip') {
      secrets[String(id)] = { ...secret, gossip: [...(secret.gossip ?? []), { round, target: chosen, crasher: roleOf(chosen) === 'crasher' }] }
    } else if (secret.role === 'coffee') {
      secrets[String(id)] = { ...secret, coffee: [...(secret.coffee ?? []), { round, target: chosen, saved: kind === 'saved' }] }
    } else if (secret.role === 'guest') {
      secrets[String(id)] = { ...secret, hunches: [...(secret.hunches ?? []), { round, target: chosen }] }
    }
  }

  const sleeper = kind === 'slept' ? target : null
  const awake = state.awake.filter((id) => id !== sleeper)
  const out: Out[] = sleeper === null ? state.out : [...state.out, { id: sleeper, round, how: 'sleep', role: roleOf(sleeper), flavor }]
  const cleared = [...state.cleared.filter((id) => id !== sleeper), ...(kind === 'scare' && target !== null ? [target] : [])]

  // O nome mais cochichado: só convidado comum conta (o resto entregaria papel).
  const hunches = state.awake.filter((id) => roleOf(id) === 'guest' && picks[id] !== undefined).map((id) => picks[id])
  const counts = [...new Set(hunches)].map((id) => ({ id, count: hunches.filter((other) => other === id).length }))
  const loudest = counts.filter((entry) => entry.count === Math.max(...counts.map(({ count }) => count)))
  const buzz = loudest.length === 1 && loudest[0].count >= 2 && awake.includes(loudest[0].id) ? loudest[0] : null

  const dreams = dreamersOf(state).filter((id) => picks[id] !== undefined).map((id) => picks[id])
  const dream = plurality(dreams.filter((id) => awake.includes(id)), ctx.rng)
  const facts: PublicFacts = { awake, cleared, caught: caughtOf(state), left: state.crashersLeft, clues: state.clues }
  const clue = makeClue({
    facts,
    round,
    crashers: awake.filter((id) => roleOf(id) === 'crasher'),
    players: ctx.players,
    dream,
    lastVotes: state.ballots.filter((ballot) => !ballot.runoff).at(-1)?.votes ?? null,
    aim: clueAim(round),
    rng: ctx.rng,
  })

  const next: State = {
    ...state,
    awake,
    out,
    cleared,
    news,
    buzz,
    clues: clue ? [...state.clues, clue] : state.clues,
    log: [...state.log, { round, news: kind, who: news.id, out: null, caught: false }],
    private: secrets,
  }
  return enter(next, ctx, 'morning', MORNING_SECONDS, false)
}

/** Murmúrios válidos dos que já saíram — devolve o mesmo estado se nada mudou. */
function shareMurmurs(state: State, ctx: EngineCtx): State {
  const murmurs: Record<string, number> = {}
  for (const { id } of state.out) {
    const target = inputFor(ctx, state.inputKey, id)?.murmur
    if (typeof target === 'number' && state.awake.includes(target)) murmurs[String(id)] = target
  }
  return JSON.stringify(murmurs) === JSON.stringify(state.murmurs) ? state : { ...state, murmurs }
}

function readVotes(state: State, ctx: EngineCtx): Record<string, number> {
  const candidates = candidatesOf(state)
  const votes: Record<string, number> = {}
  for (const id of votersOf(state)) {
    const target = inputFor(ctx, state.inputKey, id)?.vote
    if (typeof target === 'number' && target !== id && candidates.includes(target)) votes[String(id)] = target
  }
  return votes
}

function countVotes(state: State, ctx: EngineCtx): State {
  const votes = readVotes(state, ctx)
  const tally = tallyVotes(state, votes)
  const runoff = state.phase === 'runoff'
  const next: State = { ...state, ballots: [...state.ballots, { round: state.round, runoff, votes }] }
  const top = tally.length ? leaders(tally) : runoff ? state.tied : []
  if (top.length > 1 && !runoff) return enter(next, ctx, 'runoff', RUNOFF_SECONDS, true, { tied: top })

  const out = top.length ? (top.length === 1 ? top[0] : pick(top, ctx.rng)) : null
  const role = out === null ? null : state.private[String(out)].role
  const how: Verdict['how'] = out === null ? 'none' : top.length > 1 ? 'bottle' : runoff ? 'runoff' : 'votes'
  const flavor = Math.floor(ctx.rng() * 1000)
  const verdict: Verdict = { out, role, how, tally, flavor }
  const caught = role === 'crasher'
  return enter(next, ctx, 'verdict', VERDICT_SECONDS, false, {
    verdict,
    awake: state.awake.filter((id) => id !== out),
    cleared: state.cleared.filter((id) => id !== out),
    out: out === null || role === null ? state.out : [...state.out, { id: out, round: state.round, how: 'vote', role, flavor }],
    crashersLeft: state.crashersLeft - (caught ? 1 : 0),
    log: state.log.map((entry) => (entry.round === state.round ? { ...entry, out, caught } : entry)),
  })
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function endReason(state: State): EndReason | null {
  if (state.crashersLeft === 0) return 'caught'
  if (state.awake.length <= state.crashersLeft) return 'asleep'
  const votesLeft = state.totalRounds - state.round
  if (votesLeft === 0) return 'midnight'
  return state.crashersLeft > votesLeft ? 'relegated' : null
}

/** Prêmios engraçados do fim (só entram os que fazem sentido na partida). */
function awardsOf(state: State): Award[] {
  const secretOf = (id: number) => state.private[String(id)]
  const crashers = state.roster.filter((id) => secretOf(id).role === 'crasher')
  const guests = state.roster.filter((id) => !crashers.includes(id))
  const votesBy = (id: number) => state.ballots.map((ballot) => ballot.votes[String(id)]).filter((target) => target !== undefined)
  const votesOn = (id: number) => state.ballots.flatMap((ballot) => Object.values(ballot.votes)).filter((target) => target === id).length
  const best = (key: AwardKey, ids: readonly number[], value: (id: number) => number, min: number, lowest = false): Award[] => {
    if (!ids.length) return []
    const values = ids.map(value)
    const top = lowest ? Math.min(...values) : Math.max(...values)
    // Mais de três empatados não é prêmio, é multidão.
    const winners = ids.filter((_, index) => values[index] === top)
    return top >= min && winners.length <= 3 ? [{ key, ids: winners, value: top }] : []
  }
  const hits = (id: number) =>
    [...votesBy(id), ...(secretOf(id).hunches ?? []).map((hunch) => hunch.target)].filter((target) => crashers.includes(target)).length
  const survivors = crashers.filter((id) => state.awake.includes(id))
  return [
    ...best('nose', guests, hits, 1),
    ...best('framed', guests, votesOn, 2),
    ...best('ninja', survivors, votesOn, 0, true),
    ...best('coffee', guests, (id) => (secretOf(id).coffee ?? []).filter((cup) => cup.saved).length, 1),
    ...best('thumb', guests, (id) => votesBy(id).filter((target) => !crashers.includes(target)).length, 2),
    ...state.out.filter((entry) => entry.how === 'sleep').slice(0, 1).map((entry): Award => ({ key: 'sleeper', ids: [entry.id], value: entry.round })),
  ]
}

function finish(state: State, reason: EndReason): State {
  const final: Final = {
    winner: reason === 'caught' ? 'party' : 'crashers',
    reason,
    roles: Object.fromEntries(Object.entries(state.private).map(([id, secret]) => [id, secret.role])),
    awards: awardsOf(state),
  }
  return { ...state, phase: 'end', inputKey: 'end', deadline: null, acted: [], over: true, final }
}

// ---------------------------------------------------------------------------
// O passo
// ---------------------------------------------------------------------------

function step(state: State, ctx: EngineCtx): State {
  if (state.over) return state
  switch (state.phase) {
    case 'roles':
      if (timeUp(state, ctx) || allOnlineActed(ctx, state.inputKey, state.roster)) return startNight(state, ctx, 1)
      return refreshActed(state, ctx)

    case 'night': {
      const everyone = allOnlineActed(ctx, state.inputKey, state.roster) && ctx.now >= state.since + NIGHT_MIN_MS
      if (timeUp(state, ctx) || everyone) return resolveNight(state, ctx)
      return sharePicks(refreshActed(state, ctx), nightPicks(state, ctx))
    }

    case 'morning':
      if (!timeUp(state, ctx)) return state
      return clueOf(state) ? enter(state, ctx, 'clue', CLUE_SECONDS, false) : enter(state, ctx, 'day', state.talkSeconds, true)

    case 'clue':
      return timeUp(state, ctx) ? enter(state, ctx, 'day', state.talkSeconds, true) : state

    case 'day': {
      if (timeUp(state, ctx) || allOnlineActed(ctx, state.inputKey, state.awake)) return enter(state, ctx, 'vote', VOTE_SECONDS, true)
      return shareMurmurs(refreshActed(state, ctx, state.inputKey, state.awake), ctx)
    }

    case 'vote':
    case 'runoff': {
      if (timeUp(state, ctx) || allOnlineActed(ctx, state.inputKey, votersOf(state))) return countVotes(state, ctx)
      const acted = Object.keys(readVotes(state, ctx)).map(Number)
      return sameIds(state.acted, acted) ? state : withActed(state, acted)
    }

    case 'verdict': {
      if (!timeUp(state, ctx)) return state
      const reason = endReason(state)
      return reason ? finish(state, reason) : startNight(state, ctx, state.round + 1)
    }

    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Bot (testes e prévia): gente comum — segue a pista metade das vezes
// ---------------------------------------------------------------------------

function bot(state: State, playerId: number, ctx: EngineCtx): Record<string, unknown> | null {
  const secret = state.private[String(playerId)]
  const { rng } = ctx
  switch (state.phase) {
    case 'roles':
      return { ok: true }
    case 'night': {
      const targets = nightTargets(state, playerId, secret)
      return targets.length ? { target: pick(targets, rng) } : { target: null }
    }
    case 'day':
      return isOut(state, playerId) ? { murmur: pick(state.awake, rng) } : { ready: true }
    case 'vote':
    case 'runoff': {
      const options = candidatesOf(state).filter((id) => id !== playerId)
      if (!options.length || !votersOf(state).includes(playerId)) return null
      const known = secret.gossip?.find((entry) => entry.crasher && options.includes(entry.target))
      if (known) return { vote: known.target }
      const team = secret.team ?? []
      const others = options.filter((id) => !team.includes(id))
      const pool = others.length ? others : options
      if (rng() < 0.5) return { vote: pick(pool, rng) }
      const chance = suspicion(publicFacts(state))
      const top = Math.max(...pool.map((id) => chance[id] ?? 0))
      return { vote: pick(pool.filter((id) => (chance[id] ?? 0) === top), rng) }
    }
    default:
      return null
  }
}

/** Sorteio de frase estável a partir do número guardado no estado. */
export function lineOf<T>(lines: readonly T[], flavor: number): T {
  return lines[((flavor % lines.length) + lines.length) % lines.length]
}

export const engine: HalloweenEngine<State> = { init, step, bot }
