import { makeCtx, makePlayers } from '../../engine/testkit'
import type { EngineCtx, HCommand, HInput } from '../../engine/types'
import { KIND_INFO, ORDERS, type GestureKind } from './content'
import { MESA_KEY, engine, mesaOf, type RoundKind, type State } from './engine'

/** Atalhos dos testes do "Finge que Sabe". Só os testes importam isto. */

export const NOW = 1_000_000
export type Fields = Record<string, unknown>
export const PLAIN = { rounds: 3, chaos: false }
export const skip: HCommand = { id: 1, type: 'skip' }

export function start(n = 5, options: Fields = PLAIN, extra: Partial<EngineCtx> = {}): State {
  return engine.init(makeCtx({ players: makePlayers(n), now: NOW, options, ...extra }))
}

/** ctx num instante, com as respostas `{ jogador: campos }` na chave da fase. */
export function ctxAt(state: State, now: number, answers: Record<number, Fields> = {}, extra: Partial<EngineCtx> = {}): EngineCtx {
  const inputs: Record<number, HInput> = {}
  for (const [id, fields] of Object.entries(answers)) inputs[Number(id)] = { ...fields, k: state.inputKey }
  return makeCtx({ players: makePlayers(Math.max(1, ...state.roster)), now, inputs, ...extra })
}

/** Refaz as cartas do gesto atual com o fingidor, o tipo e a ordem escolhidos. */
export function rig(state: State, faker: number | null, mode: RoundKind = 'normal', kind: GestureKind = state.kind, index = 0): State {
  const mesa = mesaOf(state)
  const order = ORDERS[kind][index]
  const plan = mesa.plan.map((old, position) => (position === state.gesture - 1 ? kind : old))
  const secrets: State['private'] = { [MESA_KEY]: { ...mesa, faker: mode === 'normal' ? faker : null, mode, order, plan } }
  for (const id of state.roster) {
    const fake = mode === 'everyone' || (mode === 'normal' && id === faker)
    secrets[String(id)] = { fake, text: fake ? KIND_INFO[kind].fake[0] : order }
  }
  return { ...state, kind, private: secrets }
}

/** Avança pelos prazos (ninguém age) até a fase pedida. */
export function toPhase(state: State, phase: State['phase']): State {
  let current = state
  for (let i = 0; i < 20 && current.phase !== phase; i += 1) current = engine.step(current, ctxAt(current, current.deadline ?? NOW))
  if (current.phase !== phase) throw new Error(`não chegou em ${phase} (parou em ${current.phase})`)
  return current
}

/** Vai até a votação e vota: `votes` = { eleitor: alvo }. Volta no veredito. */
export function voteIn(state: State, votes: Record<number, number>): State {
  const ballot = toPhase(state, 'vote')
  const answers = Object.fromEntries(Object.entries(votes).map(([id, target]) => [id, { vote: target }]))
  return engine.step(ballot, ctxAt(ballot, ballot.deadline ?? NOW, answers))
}

/** Passa a fase atual no prazo. */
export function next(state: State): State {
  return engine.step(state, ctxAt(state, state.deadline ?? NOW))
}

/** O estado como a TV e os celulares recebem. */
export function publicOf(state: State): State {
  const copy: Partial<State> = { ...state }
  delete copy.private
  return copy as State
}
