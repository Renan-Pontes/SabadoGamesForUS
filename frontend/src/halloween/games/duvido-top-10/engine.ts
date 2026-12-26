import { answerDeadline, deadlineIn, inputFor, onlineRoster, shuffle, timeUp } from '../../engine/helpers'
import type { EngineCtx, HalloweenEngine } from '../../engine/types'
import { LISTAS, RESERVA, listaPorId, listasVistas, montaBaralho } from './baralho'
import { hostCorrection } from './correcoes'
import type { TopList } from './listas/tipos'
import {
  BUDGET_MS,
  DOUBT_S,
  FINALE_LISTS,
  GONE_MS,
  LAST_REVEAL_S,
  MAX_ROUNDS,
  REVEAL_S,
  SUSPENSE_S,
  aliveIds,
  bump,
  changeLives,
  circleIds,
  doubters,
  finishList,
  isOnline,
  itemAt,
  lastSpeaker,
  livesOf,
  nextAfter,
  nobodyLoses,
  onlineCircle,
  pickReader,
  settingsOf,
  startLast,
  startList,
  startTurn,
  startVerdict,
  withReader,
  type State,
  type Verdict,
  type VerdictKind,
} from './regras'

export type { State } from './regras'

/**
 * Motor do Duvido! Top 10.
 *
 *   intro → turn (uma vez por fala) → doubt → verdict → suspense → result → reveal → intro…
 *                └ dez falas → last ───────────────────────────────┘
 *
 * O app não ouve ninguém: conta as falas, guarda quem duvidou primeiro e
 * acredita no leitor. O que der errado, o host conserta (correcoes.ts).
 */

/** A partir de quantas falas o leitor pode encerrar com "Saíram todos". */
export const ALL_FROM = 7
/** O leitor só fala pelo outro depois disto: evita contar a mesma fala duas vezes. */
const READER_SAY_AFTER_MS = 1200
/** Dúvida da vez anterior que chegou atrasada ainda vale por este tempo. */
const LATE_DOUBT_MS = 4000
const MAX_WAITS = 12

type Doubt = { id: number; at: number }

/** Instante do toque, nunca no futuro. */
function touchedAt(value: unknown, now: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(value, now) : now
}

function doubtsOn(state: State, ctx: EngineCtx, key: string, target: number): Doubt[] {
  return circleIds(state).flatMap((id) => {
    const input = inputFor(ctx, key, id)
    return id !== target && input?.doubt === true ? [{ id, at: touchedAt(input.at, ctx.now) }] : []
  })
}

/** Quem duvidou antes; no mesmo milésimo, sorteio. */
function firstDoubt(doubts: readonly Doubt[], rng: () => number): number {
  const best = Math.min(...doubts.map((doubt) => doubt.at))
  const tied = doubts.filter((doubt) => doubt.at === best)
  return tied.length === 1 ? tied[0].id : shuffle(tied, rng)[0].id
}

export function createEngine(lists: readonly TopList[]): HalloweenEngine<State> {
  const pool = lists.length ? lists : [RESERVA]
  const close = (state: State, ctx: EngineCtx, verdict: Verdict) => finishList(state, ctx, pool, verdict)

  // -------------------------------------------------------------------------
  // Falas e dúvidas
  // -------------------------------------------------------------------------

  function openDoubt(state: State, ctx: EngineCtx, target: number, by: number, key: string): State {
    return { ...state, phase: 'doubt', doubt: { by, target, key }, deadline: deadlineIn(ctx.now, DOUBT_S), turnGoneAt: null }
  }

  function pass(state: State, ctx: EngineCtx): State {
    const passes = state.passes + 1
    const next = state.turn === null ? null : nextAfter(state, ctx, state.turn)
    if (next === null || passes > circleIds(state).length * 2 || onlineCircle(state, ctx).length < 2) {
      return close(state, ctx, nobodyLoses('cancel'))
    }
    return startTurn(state, ctx.now, next, { passes })
  }

  function speech(state: State, ctx: EngineCtx): { at: number } | null {
    if (state.phase !== 'turn' || state.turn === null) return null
    const own = inputFor(ctx, state.inputKey, state.turn)
    if (own?.say === true) return { at: touchedAt(own.at, ctx.now) }
    const helper = state.reader === null ? undefined : inputFor(ctx, state.inputKey, state.reader)
    if (helper?.say !== true) return null
    const at = touchedAt(helper.at, ctx.now)
    return at >= state.turnAt + READER_SAY_AFTER_MS ? { at } : null
  }

  /** `turn` e `last`: dúvida, fala, "saíram todos" ou o relógio. */
  function stepTalk(state: State, ctx: EngineCtx): State {
    const key = state.inputKey
    const last = lastSpeaker(state)
    const said = speech(state, ctx)

    if (last !== null) {
      const now = doubtsOn(state, ctx, key, last).filter((doubt) => !said || doubt.at <= said.at)
      if (now.length) return openDoubt(state, ctx, last, firstDoubt(now, ctx.rng), key)
    }

    // Dúvidas que saíram do celular na vez anterior e só chegaram agora.
    if (state.prevKey && last !== null && ctx.now - state.turnAt < LATE_DOUBT_MS) {
      const previous = state.trail.at(-2) ?? null
      const late = previous === null ? [] : doubtsOn(state, ctx, state.prevKey, previous).filter((doubt) => doubt.at <= state.saidAt)
      if (previous !== null && late.length) {
        // Duvidou antes do FALEI: a fala nova volta atrás.
        const rewound = bump({ ...state, trail: state.trail.slice(0, -1), turn: last }, last, 'said', -1)
        return openDoubt(rewound, ctx, previous, firstDoubt(late, ctx.rng), state.prevKey)
      }
      const fresh = doubtsOn(state, ctx, state.prevKey, last).filter((doubt) => doubt.at > state.saidAt)
      if (fresh.length) return openDoubt(state, ctx, last, firstDoubt(fresh, ctx.rng), state.prevKey)
    }

    if (said && state.turn !== null) {
      const speaker = state.turn
      const spoken = bump({ ...state, trail: [...state.trail, speaker], passes: 0 }, speaker, 'said')
      const extra = { prevKey: key, saidAt: said.at }
      if (spoken.trail.length >= 10) return startLast(spoken, ctx.now, extra)
      const next = nextAfter(spoken, ctx, speaker)
      return next === null ? close(spoken, ctx, nobodyLoses('cancel')) : startTurn(spoken, ctx.now, next, extra)
    }

    if (state.reader !== null && inputFor(ctx, key, state.reader)?.all === true && state.trail.length >= ALL_FROM) {
      return close(state, ctx, nobodyLoses('all'))
    }
    if (state.phase === 'last') return timeUp(state, ctx) ? close(state, ctx, nobodyLoses('all')) : state
    if (ctx.command?.type === 'skip') return pass(state, ctx)
    if (!timeUp(state, ctx) || state.turn === null) return state
    if (!isOnline(ctx, state.turn)) return pass(state, ctx)
    return close(state, ctx, { ...nobodyLoses('cancel'), kind: 'time', loser: state.turn, cost: state.cost })
  }

  function stepDoubt(state: State, ctx: EngineCtx): State {
    if (!timeUp(state, ctx) || !state.doubt) return state
    const all = doubtsOn(state, ctx, state.doubt.key, state.doubt.target)
    // Alguém com o toque mais antigo pode ter chegado depois: vale o toque.
    const by = all.length > 1 ? firstDoubt(all, ctx.rng) : state.doubt.by
    const reveal = state.reader === null ? listaPorId(pool, state.list.id) : null
    return startVerdict({ ...state, doubt: { ...state.doubt, by } }, ctx.now, { reveal })
  }

  // -------------------------------------------------------------------------
  // Veredito
  // -------------------------------------------------------------------------

  function decide(state: State, ctx: EngineCtx, kind: 'in' | 'out' | 'repeat', index: unknown, swap: boolean): State {
    if (!state.doubt) return close(state, ctx, nobodyLoses('cancel'))
    const { by } = state.doubt
    let next = state
    // "Era de quem acabou de falar": a pessoa da vez falou e não deu tempo de tocar em FALEI.
    if (swap && state.turn !== null && state.turn !== by && state.turn !== state.doubt.target) {
      next = bump({ ...state, trail: [...state.trail, state.turn], doubt: { ...state.doubt, target: state.turn } }, state.turn, 'said')
    }
    const target = next.doubt?.target ?? state.doubt.target
    const found = kind === 'out' ? null : itemAt(listaPorId(pool, state.list.id), index)
    const verdict: Verdict = {
      kind,
      item: found?.index ?? null,
      name: found?.item.name ?? null,
      detail: found?.item.detail ?? null,
      loser: kind === 'in' ? by : target,
      winner: kind === 'in' ? target : by,
      cost: state.cost,
    }
    return { ...next, phase: 'suspense', inputKey: `s${state.seq}`, deadline: deadlineIn(ctx.now, SUSPENSE_S), verdict, split: false, reveal: null }
  }

  function kindOf(value: unknown): 'in' | 'out' | 'repeat' | null {
    return value === 'in' || value === 'out' || value === 'repeat' ? value : null
  }

  function takeOver(state: State, ctx: EngineCtx): State {
    if (state.takeovers >= 2) return close(state, ctx, nobodyLoses('cancel'))
    const avoid = [state.doubt?.by, state.doubt?.target, state.reader].filter((id): id is number => typeof id === 'number')
    const reader = pickReader(state, ctx, avoid)
    return startVerdict(withReader(state, reader, pool), ctx.now, {
      takeovers: state.takeovers + 1,
      reveal: reader === null ? listaPorId(pool, state.list.id) : null,
    })
  }

  function stepVerdict(state: State, ctx: EngineCtx): State {
    const answer = (id: number) => {
      const input = inputFor(ctx, state.inputKey, id)
      const kind = kindOf(input?.verdict)
      return input && kind ? { kind, item: input.item, swap: input.swap === true } : null
    }
    if (state.reader !== null) {
      const call = answer(state.reader)
      if (call) return decide(state, ctx, call.kind, call.item, call.swap)
      if (ctx.command?.type === 'skip') return close(state, ctx, nobodyLoses('cancel'))
      return timeUp(state, ctx) ? takeOver(state, ctx) : state
    }

    // Sem leitor: a lista está aberta na TV e a dupla decide; sem acordo, o host.
    const host = ctx.players.find((player) => player.isHost)?.id ?? null
    const pair = state.doubt ? [state.doubt.by, state.doubt.target] : []
    const voters = state.split ? (host === null ? [] : [host]) : pair
    const votes = voters.flatMap((id) => answer(id) ?? [])
    const agreed = votes.length > 0 && votes.every((vote) => (vote.kind === 'in') === (votes[0].kind === 'in'))
    const everyone = votes.length > 0 && votes.length === voters.length
    const expired = timeUp(state, ctx)
    if (agreed && (everyone || expired)) return decide(state, ctx, votes[0].kind, votes[0].item, false)
    if (everyone) return startVerdict(state, ctx.now, { split: true })
    return expired ? close(state, ctx, nobodyLoses('cancel')) : state
  }

  // -------------------------------------------------------------------------
  // Entre listas e fim
  // -------------------------------------------------------------------------

  const outOfTime = (state: State, now: number) => state.budgetMs > 0 && now - state.startedAt >= state.budgetMs

  function leaders(state: State): number[] {
    const top = Math.max(0, ...state.ring.map((id) => livesOf(state, id)))
    return aliveIds(state).filter((id) => livesOf(state, id) === top)
  }

  function endsAfterThis(state: State): boolean {
    if (aliveIds(state).length <= 1 || state.round >= MAX_ROUNDS) return true
    if (state.finale) return state.finaleLeft <= 1
    return false
  }

  function finish(state: State): State {
    const next: State = { ...state, phase: 'final', inputKey: 'fim', over: true, deadline: null, reveal: null, turn: null, reader: null }
    delete next.private
    return next
  }

  /**
   * Acabou o tempo: só quem está na frente continua, com uma vida só. Líder
   * isolado leva uma vida de vantagem contra quem vem logo atrás.
   */
  function enterFinale(state: State): State {
    const first = leaders(state)
    const chasing = aliveIds(state).filter((id) => !first.includes(id))
    const second = Math.max(0, ...chasing.map((id) => livesOf(state, id)))
    const top = first.length > 1 ? first : [...first, ...chasing.filter((id) => livesOf(state, id) === second)]
    let next: State = { ...state, finale: true, finaleLeft: Math.max(FINALE_LISTS, Math.min(5, top.length - 1)) }
    const others = aliveIds(state).filter((id) => !top.includes(id)).sort((a, b) => livesOf(state, a) - livesOf(state, b))
    for (const id of others) next = changeLives(next, id, -livesOf(next, id))
    for (const id of top) next = changeLives(next, id, (first.length === 1 && id === first[0] ? 2 : 1) - livesOf(next, id))
    return next
  }

  function nextList(state: State, ctx: EngineCtx): State {
    if (endsAfterThis(state)) return finish(state)
    const base = state.finale ? { ...state, finaleLeft: state.finaleLeft - 1 } : outOfTime(state, ctx.now) ? enterFinale(state) : state
    const from = state.verdict?.loser ?? null
    const alive = (id: number) => livesOf(base, id) > 0
    // Quem perdeu a vida começa a próxima; sem perdedor, segue a roda.
    const starter = from !== null && alive(from) ? from : nextAfter({ ...base, reader: null }, ctx, from ?? lastSpeaker(state) ?? state.starter)
    return startList(base, ctx, pool, starter ?? aliveIds(base)[0], {
      round: state.round + 1,
      deckAt: state.deckAt + 1,
      ...(state.nextReader === null ? {} : { reader: state.nextReader }),
    })
  }

  function stepIntro(state: State, ctx: EngineCtx): State {
    if (!timeUp(state, ctx)) return state
    let ready = state
    if (onlineCircle(ready, ctx).length < 2) {
      ready = withReader(state, pickReader({ ...state, reader: null }, ctx, [state.starter]), pool)
      if (onlineCircle(ready, ctx).length < 2) {
        // Sobrou só um celular ligado: espera a turma voltar, mas não para sempre.
        if (state.waits >= MAX_WAITS) return finish(state)
        return { ...state, waits: state.waits + 1, deadline: deadlineIn(ctx.now, 5) }
      }
    }
    const able = onlineCircle(ready, ctx)
    const first = able.includes(ready.starter) ? ready.starter : nextAfter(ready, ctx, ready.starter)
    return startTurn(ready, ctx.now, first ?? able[0], { saidAt: ctx.now })
  }

  // -------------------------------------------------------------------------
  // Quem sumiu
  // -------------------------------------------------------------------------

  /** Leitor offline: outro assume. Na vez offline: passa, sem perder vida. */
  function stepGone(state: State, ctx: EngineCtx): State {
    if (!['intro', 'turn', 'last', 'verdict'].includes(state.phase)) return state
    if (state.reader !== null) {
      if (isOnline(ctx, state.reader)) {
        if (state.readerGoneAt !== null) return { ...state, readerGoneAt: null }
      } else if (state.readerGoneAt === null) {
        return { ...state, readerGoneAt: ctx.now }
      } else if (ctx.now - state.readerGoneAt >= GONE_MS) {
        if (state.phase === 'verdict') return takeOver(state, ctx)
        const busy = [state.turn, lastSpeaker(state), state.phase === 'intro' ? state.starter : null]
        return withReader(state, pickReader(state, ctx, busy.filter((id): id is number => id !== null)), pool)
      }
    }
    if (state.phase === 'turn' && state.turn !== null) {
      if (isOnline(ctx, state.turn)) return state.turnGoneAt === null ? state : { ...state, turnGoneAt: null }
      if (state.turnGoneAt === null) return { ...state, turnGoneAt: ctx.now }
      if (ctx.now - state.turnGoneAt >= GONE_MS) return pass(state, ctx)
    }
    return state
  }

  function stepOnce(state: State, ctx: EngineCtx): State {
    if (state.over) return state
    if (ctx.command) {
      const fixed = hostCorrection(state, ctx, pool, ctx.command)
      if (fixed) return fixed
    }
    if (ctx.command?.type !== 'skip') {
      const checked = stepGone(state, ctx)
      if (checked !== state) return checked
    }
    switch (state.phase) {
      case 'intro':
        return stepIntro(state, ctx)
      case 'turn':
      case 'last':
        return stepTalk(state, ctx)
      case 'doubt':
        return stepDoubt(state, ctx)
      case 'verdict':
        return stepVerdict(state, ctx)
      case 'suspense':
        return timeUp(state, ctx) ? close(state, ctx, state.verdict ?? nobodyLoses('cancel')) : state
      case 'result':
        if (!timeUp(state, ctx)) return state
        return { ...state, phase: 'reveal', inputKey: `x${state.seq}`, deadline: deadlineIn(ctx.now, endsAfterThis(state) ? LAST_REVEAL_S : REVEAL_S) }
      case 'reveal':
        return timeUp(state, ctx) ? nextList(state, ctx) : state
      default:
        return state
    }
  }

  return {
    init(ctx) {
      const { tema, nivel, vidas, duracao, tempo } = settingsOf(ctx.options)
      const roster = onlineRoster(ctx)
      const ring = shuffle(roster, ctx.rng)
      const deck = montaBaralho(pool, tema, nivel, ctx.rng, listasVistas())
      const base: State = {
        phase: 'intro',
        inputKey: 'i0',
        deadline: null,
        roster,
        over: false,
        acted: [],
        round: 1,
        seq: 0,
        ring,
        lives: Object.fromEntries(roster.map((id) => [String(id), vidas])),
        maxLives: vidas,
        cost: 1,
        fallen: [],
        deck,
        deckAt: 0,
        list: { id: '', title: '', category: 'mundo', level: 1 },
        reader: null,
        nextReader: null,
        reads: {},
        starter: ring[0],
        turn: null,
        trail: [],
        turnAt: ctx.now,
        saidAt: ctx.now,
        turnSeconds: tempo,
        passes: 0,
        prevKey: null,
        doubt: null,
        verdict: null,
        split: false,
        takeovers: 0,
        lastCall: null,
        reveal: null,
        note: null,
        stats: {},
        readerGoneAt: null,
        turnGoneAt: null,
        waits: 0,
        startedAt: ctx.now,
        budgetMs: BUDGET_MS[duracao],
        finale: false,
        finaleLeft: 0,
      }
      const first = startList(base, ctx, pool, ring[0], { round: 1, deckAt: 0 })
      // A primeira tela também apresenta o jogo: um pouco mais de tempo.
      return { ...first, deadline: answerDeadline(ctx.now, 9) }
    },

    step(state, ctx) {
      // Até assentar: uma fala pode chegar junto com a dúvida sobre ela.
      let current = stepOnce(state, ctx)
      if (current === state) return state
      const quiet: EngineCtx = { ...ctx, command: null }
      for (let i = 0; i < 12; i += 1) {
        const next = stepOnce(current, quiet)
        if (next === current) break
        current = next
      }
      return current
    },

    bot(state, playerId, ctx) {
      const { rng, now } = ctx
      const said = state.trail.length
      if (state.phase === 'turn' && playerId === state.turn) {
        const roll = rng()
        if (roll < 0.22) return { say: true, at: now }
        return said > 0 && roll > 0.985 ? { doubt: true, at: now } : null
      }
      if ((state.phase === 'turn' || state.phase === 'last') && doubters(state).includes(playerId)) {
        const chance = (0.02 + 0.012 * said) / Math.max(1, doubters(state).length)
        return rng() < chance ? { doubt: true, at: now } : null
      }
      if (state.phase === 'last' && playerId === state.reader) return rng() < 0.3 ? { all: true } : null
      if (state.phase === 'verdict') {
        const kind: VerdictKind = state.seq % 9 === 0 ? 'repeat' : state.seq % 2 ? 'in' : 'out'
        const reply = { verdict: kind, item: kind === 'out' ? null : state.seq % 10 }
        if (state.reader !== null) return playerId === state.reader && rng() < 0.2 ? reply : null
        if (state.split) return ctx.players.some((player) => player.id === playerId && player.isHost) ? reply : null
        if (playerId === state.doubt?.target && state.seq % 5 === 0) return { verdict: kind === 'in' ? 'out' : 'in', item: null }
        return playerId === state.doubt?.by || playerId === state.doubt?.target ? reply : null
      }
      return null
    },
  }
}

export const engine = createEngine(LISTAS)
