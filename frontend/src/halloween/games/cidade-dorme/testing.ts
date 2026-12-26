import { pick, seededRng } from '../../engine/helpers'
import { makePlayers } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import { suspicion } from './clues'
import { candidatesOf, engine, isOut, nightTargets, publicFacts, votersOf, type State } from './engine'

/**
 * Mesas de mentira para medir o equilíbrio da "Cidade Dorme". Só os testes
 * importam este arquivo.
 *
 *  - `acaso`: todo mundo vota em qualquer um (a sorte pura);
 *  - `sofa`: gente de festa — metade segue as pistas, metade vai no palpite;
 *    penetra tenta empurrar a culpa no suspeito da vez;
 *  - `detetive`: convidados que fazem a conta perfeita com todas as pistas,
 *    e penetras que derrubam quem já está limpo.
 */
export type Table = 'acaso' | 'sofa' | 'detetive'

/** Chance de um convidado seguir a conta das pistas (senão, palpite solto). */
const FOLLOWS: Record<Table, number> = { acaso: 0, sofa: 0.5, detetive: 1 }
/** Chance de acreditar na Fofoqueira quando ela entrega um penetra de verdade. */
const BELIEVES: Record<Table, number> = { acaso: 0, sofa: 0.35, detetive: 0.6 }

/** A conta é a mesma para a mesa inteira: guarda a última (os 15 bots votam juntos). */
let cached: { key: string; chance: Record<number, number> } | null = null

function suspects(state: State): Record<number, number> {
  const facts = publicFacts(state)
  const key = JSON.stringify(facts)
  if (cached?.key !== key) cached = { key, chance: suspicion(facts) }
  return cached.chance
}

function brain(table: Table) {
  return (state: State, id: number, ctx: EngineCtx): Record<string, unknown> | null => {
    const { rng } = ctx
    const secret = state.private[String(id)]
    if (state.phase === 'roles') return { ok: true }
    if (state.phase === 'day') return isOut(state, id) ? { murmur: pick(state.awake, rng) } : { ready: true }
    const chance = table === 'acaso' ? {} as Record<number, number> : suspects(state)
    const most = (ids: readonly number[]) => {
      const top = Math.max(...ids.map((other) => chance[other] ?? 0))
      return pick(ids.filter((other) => (chance[other] ?? 0) === top), rng)
    }
    if (state.phase === 'night') {
      const targets = nightTargets(state, id, secret)
      if (!targets.length) return { target: null }
      if (secret.role === 'crasher' && table === 'detetive') {
        // Derruba quem já está limpo: é em quem a mesa confia.
        const low = Math.min(...targets.map((other) => chance[other] ?? 0))
        return { target: pick(targets.filter((other) => (chance[other] ?? 0) === low), rng) }
      }
      if (table !== 'acaso' && isOut(state, id) && secret.role !== 'crasher') return { target: most(targets) }
      return { target: pick(targets, rng) }
    }
    if (state.phase !== 'vote' && state.phase !== 'runoff') return null
    if (!votersOf(state).includes(id)) return null
    const options = candidatesOf(state).filter((other) => other !== id)
    if (!options.length) return null
    if (table === 'acaso') return { vote: pick(options, rng) }
    if (secret.role === 'crasher') {
      const others = options.filter((other) => !secret.team?.includes(other))
      return { vote: others.length ? most(others) : pick(options, rng) }
    }
    const gossip = state.roster.find((other) => state.private[String(other)].role === 'gossip')
    const found = gossip === undefined ? undefined : state.private[String(gossip)].gossip?.find((entry) => entry.crasher && options.includes(entry.target))
    // Quem dormiu não fala: o segredo da Fofoqueira só corre enquanto ela está na roda.
    if (found && (gossip === id || (!isOut(state, gossip as number) && rng() < BELIEVES[table]))) return { vote: found.target }
    return { vote: rng() < FOLLOWS[table] ? most(options) : pick(options, rng) }
  }
}

/**
 * Uma partida inteira sem esperar relógio: todo mundo responde e o host pula.
 * (O `runSimulation` confere o contrato a cada passo; aqui só interessa quem
 * ganha, em milhares de partidas.)
 */
export function playTable(table: Table, n: number, seed: number): State {
  const players = makePlayers(n)
  const rng = seededRng(seed)
  const think = brain(table)
  const ctx = (state: State | null, inputs: Record<number, HInput> = {}): EngineCtx => ({
    players,
    inputs,
    slots: {},
    command: state ? { id: 1, type: 'skip' } : null,
    now: 1_000_000,
    rng,
    options: {},
  })
  let state = engine.init(ctx(null))
  for (let guard = 0; !state.over; guard += 1) {
    if (guard > 200) throw new Error('a partida não termina')
    const inputs: Record<number, HInput> = {}
    for (const id of state.roster) {
      const reply = think(state, id, ctx(state))
      if (reply) inputs[id] = { ...reply, k: state.inputKey }
    }
    state = engine.step(state, ctx(state, inputs))
  }
  return state
}

export type Balance = { party: number; rounds: number; relegated: number }

/** Fração de vitórias dos convidados (e duração média, em horas) em `games` partidas. */
export function measure(table: Table, players: number, games: number): Balance {
  let party = 0
  let rounds = 0
  let relegated = 0
  for (let seed = 1; seed <= games; seed += 1) {
    const { final, round } = playTable(table, players, seed * 31 + players)
    if (final?.winner === 'party') party += 1
    if (final?.reason === 'relegated') relegated += 1
    rounds += round
  }
  return { party: party / games, rounds: rounds / games, relegated: relegated / games }
}
