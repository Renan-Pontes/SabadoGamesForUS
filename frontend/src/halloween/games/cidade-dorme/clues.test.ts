import { describe, expect, it } from 'vitest'
import { SOLVED, suspicion, type Clue } from './clues'
import { publicFacts, type State } from './engine'
import { playTable } from './testing'
import { runSimulation } from '../../engine/testkit'
import { engine } from './engine'

const clue = (partial: Partial<Clue> & Pick<Clue, 'kind' | 'ids'>): Clue => ({ round: 1, count: 0, target: null, letter: null, flavor: 0, dream: null, ...partial })

/** A pista bate com quem é penetra de verdade? */
function isTrue(entry: Clue, crashers: readonly number[]): boolean {
  const inside = entry.ids.filter((id) => crashers.includes(id)).length
  switch (entry.kind) {
    case 'group':
      return inside >= 1
    case 'pair':
      return inside === 1
    case 'same':
      return inside !== 1
    case 'clean':
      return inside === 0
    case 'votes':
      return inside === entry.count
  }
}

function games(): State[][] {
  return [5, 7, 8, 10, 12, 15].flatMap((players) => [1, 2, 3, 4].map((seed) => runSimulation(engine, { players, seed, stepMs: 5000 }).history))
}

describe('a conta das pistas', () => {
  const facts = { awake: [1, 2, 3, 4, 5], cleared: [], caught: [], left: 1, clues: [] as Clue[] }

  it('sem pista, todo mundo é igualmente suspeito', () => {
    expect(suspicion(facts)).toEqual({ 1: 0.2, 2: 0.2, 3: 0.2, 4: 0.2, 5: 0.2 })
    expect(suspicion({ ...facts, cleared: [1] })[1]).toBe(0)
  })

  it('cada tipo aperta do seu jeito', () => {
    expect(suspicion({ ...facts, clues: [clue({ kind: 'group', ids: [1, 2] })] })).toEqual({ 1: 0.5, 2: 0.5, 3: 0, 4: 0, 5: 0 })
    expect(suspicion({ ...facts, clues: [clue({ kind: 'clean', ids: [1, 2, 3] })] })[5]).toBe(0.5)
    const two = { ...facts, left: 2 }
    expect(suspicion({ ...two, clues: [clue({ kind: 'same', ids: [1, 2] })] })[1]).toBeCloseTo(1 / 4)
    expect(suspicion({ ...two, clues: [clue({ kind: 'pair', ids: [1, 2] })] })[1]).toBe(0.5)
    expect(suspicion({ ...two, clues: [clue({ kind: 'votes', ids: [1, 2, 3], count: 2, target: 4 })] })[4]).toBe(0)
  })

  it('um penetra já expulso conta para as pistas antigas', () => {
    const after = suspicion({ ...facts, awake: [1, 2, 3], caught: [4], clues: [clue({ kind: 'pair', ids: [1, 4] })] })
    expect(after[1]).toBe(0)
  })
})

describe('as pistas das partidas', () => {
  it('são sempre verdadeiras, falam de quem está acordado e nunca entregam alguém sozinhas', () => {
    const kinds = new Set<string>()
    let total = 0
    let rounds = 0
    for (const history of games()) {
      const roles = history[0].private
      const crashers = history[0].roster.filter((id) => roles[String(id)].role === 'crasher')
      for (const state of history) {
        if (state.phase !== 'morning') continue
        rounds += 1
        const today = state.clues.filter((entry) => entry.round === state.round)
        expect(today.length).toBeLessThanOrEqual(1)
        for (const entry of today) {
          total += 1
          kinds.add(entry.kind)
          expect(isTrue(entry, crashers)).toBe(true)
          expect(entry.ids.length).toBeLessThanOrEqual(6)
          expect(new Set(entry.ids).size).toBe(entry.ids.length)
          expect(entry.ids.every((id) => state.awake.includes(id))).toBe(true)
          if (entry.dream !== null) expect(entry.ids).toContain(entry.dream)
          const chance = suspicion(publicFacts(state))
          const before = suspicion({ ...publicFacts(state), clues: state.clues.filter((other) => other !== entry) })
          for (const id of state.awake) if (before[id] <= SOLVED) expect(chance[id]).toBeLessThanOrEqual(SOLVED)
          // E a conta pública nunca descarta um penetra de verdade.
          for (const id of crashers) if (state.awake.includes(id)) expect(chance[id]).toBeGreaterThan(0)
        }
      }
    }
    expect([...kinds].sort()).toEqual(['clean', 'group', 'pair', 'same', 'votes'])
    // Toda hora tem assunto (a exceção é o duelo de dois).
    expect(total / rounds).toBeGreaterThan(0.9)
  })

  it('a primeira hora sempre tem pista, em toda mesa', () => {
    for (let players = 5; players <= 15; players += 1) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const state = playTable('sofa', players, seed)
        expect(state.clues[0]?.round, `${players} pessoas, semente ${seed}`).toBe(1)
      }
    }
  })
})
