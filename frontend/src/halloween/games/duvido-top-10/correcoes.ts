import type { EngineCtx, HCommand } from '../../engine/types'
import type { TopList } from './listas/tipos'
import {
  aliveIds,
  bump,
  changeLives,
  circleIds,
  doubterOf,
  finishList,
  lastSpeaker,
  livesOf,
  nextAfter,
  nobodyLoses,
  pickReader,
  startLast,
  startList,
  startTurn,
  startVerdict,
  withReader,
  type LastCall,
  type State,
  type VarNote,
  type VerdictKind,
} from './regras'

/**
 * O VAR do host: conserta qualquer coisa, em qualquer momento, sem quebrar a
 * partida. Comando que não faz sentido agora devolve o MESMO estado.
 */

function withNote(state: State, now: number, type: VarNote['type'], a: number | null = null, b: number | null = null): State {
  return { ...state, note: { n: (state.note?.n ?? 0) + 1, at: now, type, a, b } }
}

const MID_LIST = new Set(['intro', 'turn', 'last'])
const IN_DOUBT = new Set(['doubt', 'verdict', 'suspense'])

/** Depois de mexer em vidas ou no leitor: ninguém fora da roda fica com a vez. */
export function repair(state: State, ctx: EngineCtx, lists: readonly TopList[]): State {
  if (!MID_LIST.has(state.phase)) return state
  let next = state
  if (circleIds(next).length < 2) {
    // Só sobrou uma pessoa viva (ou uma e o leitor): esta lista não dá mais jogo.
    if (state.phase !== 'intro' || aliveIds(next).length < 2) return finishList(next, ctx, lists, nobodyLoses('cancel'))
    next = withReader(next, pickReader({ ...next, reader: null }, ctx, [next.starter]), lists)
  }
  const circle = circleIds(next)
  if (next.phase === 'intro' && !circle.includes(next.starter)) {
    return { ...next, starter: nextAfter(next, ctx, next.starter) ?? next.starter }
  }
  if (next.phase === 'turn' && next.turn !== null && !circle.includes(next.turn)) {
    const turn = nextAfter(next, ctx, next.turn)
    return turn === null ? finishList(next, ctx, lists, nobodyLoses('cancel')) : startTurn(next, ctx.now, turn)
  }
  return next
}

/** Inverte o último veredito: devolve a vida de um e tira do outro. */
function flip(state: State, ctx: EngineCtx, lists: readonly TopList[]): State {
  const call = state.lastCall
  if (!call) return state
  let next = changeLives(state, call.loser, call.taken)
  let swapped: LastCall | null = null
  let kind: VerdictKind = 'cancel'
  if (call.winner !== null) {
    kind = call.kind === 'in' ? 'out' : 'in'
    const before = livesOf(next, call.winner)
    next = changeLives(next, call.winner, -call.cost)
    swapped = { ...call, loser: call.winner, winner: call.loser, kind, taken: before - livesOf(next, call.winner) }
    const doubter = doubterOf(call)
    next = bump(next, doubter.id, doubter.right ? 'right' : 'wrong', -1)
    next = bump(next, doubter.id, doubter.right ? 'wrong' : 'right')
  }
  next = { ...next, lastCall: swapped }
  if ((state.phase === 'result' || state.phase === 'reveal') && state.verdict?.loser === call.loser && call.round === state.round) {
    next = {
      ...next,
      verdict: swapped
        ? { ...state.verdict, kind, loser: swapped.loser, winner: swapped.winner, item: null, name: null, detail: null }
        : nobodyLoses('cancel'),
    }
  }
  return repair(withNote(next, ctx.now, 'flip', call.loser, call.winner), ctx, lists)
}

function changeReader(state: State, ctx: EngineCtx, lists: readonly TopList[], wanted: unknown): State {
  const last = lastSpeaker(state)
  const busy = state.phase === 'verdict' && state.doubt ? [state.doubt.by, state.doubt.target] : last === null ? [] : [last]
  const avoid = state.reader === null ? busy : [...busy, state.reader]
  const target = typeof wanted === 'number'
    ? wanted
    : pickReader(state, ctx, state.turn === null ? avoid : [...avoid, state.turn])
  if (target === null || !state.ring.includes(target)) return state
  if (state.phase === 'result' || state.phase === 'reveal') {
    return state.nextReader === target ? state : withNote({ ...state, nextReader: target }, ctx.now, 'reader', target)
  }
  if (avoid.includes(target)) return state
  if (state.phase === 'verdict') {
    return withNote(startVerdict(withReader(state, target, lists), ctx.now, { reveal: null, split: false }), ctx.now, 'reader', target)
  }
  if (!MID_LIST.has(state.phase)) return state
  // Precisam sobrar dois jogando.
  if (aliveIds(state).filter((id) => id !== target).length < 2) return state
  return repair(withNote(withReader(state, target, lists), ctx.now, 'reader', target), ctx, lists)
}

function goBack(state: State, ctx: EngineCtx): State {
  if (IN_DOUBT.has(state.phase)) {
    const by = state.doubt?.by ?? null
    const clean: State = { ...state, doubt: null, verdict: null, split: false, reveal: null }
    const back = state.turn === null ? startLast(clean, ctx.now) : startTurn(clean, ctx.now, state.turn)
    return withNote(back, ctx.now, 'undoubt', by)
  }
  const last = lastSpeaker(state)
  if ((state.phase !== 'turn' && state.phase !== 'last') || last === null) return state
  const popped = bump({ ...state, trail: state.trail.slice(0, -1) }, last, 'said', -1)
  const turn = circleIds(popped).includes(last) ? last : nextAfter(popped, ctx, last)
  return turn === null ? state : withNote(startTurn(popped, ctx.now, turn), ctx.now, 'back', turn)
}

/** Trata `var-*`; devolve null se o comando não é do VAR. */
export function hostCorrection(state: State, ctx: EngineCtx, lists: readonly TopList[], command: HCommand): State | null {
  switch (command.type) {
    case 'var-flip':
      return flip(state, ctx, lists)
    case 'var-life': {
      const { target } = command
      if (typeof target !== 'number' || !state.ring.includes(target)) return state
      const delta = command.delta === 1 ? 1 : command.delta === -1 ? -1 : 0
      const next = changeLives(state, target, delta)
      if (next === state) return state
      const type = delta < 0 ? 'take' : livesOf(state, target) === 0 ? 'revive' : 'give'
      return repair(withNote(next, ctx.now, type, target), ctx, lists)
    }
    case 'var-reader':
      return changeReader(state, ctx, lists, command.target)
    case 'var-list':
      if (!MID_LIST.has(state.phase) && !IN_DOUBT.has(state.phase)) return state
      return withNote(
        startList(state, ctx, lists, state.starter, { round: state.round, deckAt: state.deckAt + 1, reader: state.reader }),
        ctx.now,
        'list',
      )
    case 'var-back':
      return goBack(state, ctx)
    case 'var-next': {
      if (state.phase !== 'turn' || state.turn === null) return state
      const turn = nextAfter(state, ctx, state.turn)
      return turn === null ? state : withNote(startTurn(state, ctx.now, turn), ctx.now, 'next', state.turn)
    }
    default:
      return null
  }
}
