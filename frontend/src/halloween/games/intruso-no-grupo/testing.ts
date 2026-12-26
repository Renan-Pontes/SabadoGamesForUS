import { makeCtx, makePlayers } from '../../engine/testkit'
import type { EngineCtx, HCommand, HInput } from '../../engine/types'
import { TOPICS } from './content'
import { MESA_KEY, engine, mesaOf, type InCard, type RoundKind, type State } from './engine'

/** Atalhos dos testes do "Intruso no Grupo". Só os testes importam isto. */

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

/** Refaz as cartas com os intrusos e o assunto escolhidos. */
export function rig(state: State, intruders: number[], kind: RoundKind = 'normal', topicId = 0): State {
  const topic = TOPICS[topicId]
  const secrets: State['private'] = { [MESA_KEY]: { ...mesaOf(state), intruders, kind, topic: topicId } }
  for (const id of state.roster) {
    const intruder = intruders.includes(id)
    const card: InCard = { intruder, category: topic.category, categoryIcon: topic.categoryIcon, topic: intruder ? null : topic.name, icon: intruder ? null : topic.icon }
    secrets[String(id)] = card
  }
  return { ...state, private: secrets }
}

/** Todo mundo responde com `make(id)` (null = não responde) e o prazo vence. */
export function answerAll(state: State, make: (id: number) => Fields | null): State {
  const answers: Record<number, Fields> = {}
  for (const id of state.roster) {
    const fields = make(id)
    if (fields) answers[id] = fields
  }
  return engine.step(state, ctxAt(state, state.deadline ?? NOW, answers))
}

/** Avança pelos prazos (ninguém age) até a fase pedida. */
export function toPhase(state: State, phase: State['phase']): State {
  let current = state
  for (let i = 0; i < 14 && current.phase !== phase; i += 1) current = engine.step(current, ctxAt(current, current.deadline ?? NOW))
  if (current.phase !== phase) throw new Error(`não chegou em ${phase} (parou em ${current.phase})`)
  return current
}

/** Partida já na votação, com mensagens das duas levas. */
export function voting(n: number, intruders: number[], kind: RoundKind = 'normal', options: Fields = PLAIN): State {
  let state = rig(start(n, options), intruders, kind)
  state = answerAll(state, (id) => ({ msg: `primeira ${id}` }))
  state = toPhase(state, 'write')
  state = answerAll(state, (id) => ({ msg: `segunda ${id}`, to: id === 1 ? 2 : 1 }))
  return toPhase(state, 'vote')
}

/** Vota e passa do veredito. `votes`: { eleitor: alvo }. */
export function vote(state: State, votes: Record<number, number>): State {
  return answerAll(state, (id) => (votes[id] ? { vote: votes[id] } : null))
}

/** O estado como a TV e os celulares recebem. */
export function publicOf(state: State): State {
  const copy: Partial<State> = { ...state }
  delete copy.private
  return copy as State
}
