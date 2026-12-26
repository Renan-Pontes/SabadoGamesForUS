import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { BOT_FACTS } from './content'
import { engine, type DvOutcome, type DvPhase } from './engine'
import { VOICE_LINES, revealLine, spokenLine } from './voice'

const OUTCOMES: DvOutcome[] = ['fooled-all', 'all-right', 'mixed', 'no-votes']

describe('falas gravadas do Duas Verdades, Uma Mentira', () => {
  it('toda fala que a TV pede numa partida está em VOICE_LINES', () => {
    const asked = new Set<string>()
    const phases = new Set<DvPhase>()
    for (const players of [3, 5, 8, 15]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const { history } = runSimulation(engine, { players, seed })
        for (const state of history) {
          const phase = state.over ? 'final' : state.phase
          phases.add(phase)
          const line = spokenLine(state, phase)
          expect(line, `${phase} sem fala`).not.toBe('')
          asked.add(line)
        }
      }
    }
    expect([...phases].sort()).toEqual(['final', 'reveal', 'vote', 'write'])
    for (const line of asked) expect(VOICE_LINES).toContain(line)
    expect(asked.size).toBeGreaterThan(10)
  }, 60_000)

  it('todo desfecho, em qualquer vez, tem fala gravada; os fins sem ponto também', () => {
    for (const outcome of OUTCOMES) for (let turn = 1; turn <= 15; turn += 1) expect(VOICE_LINES).toContain(revealLine(outcome, turn))
    const base = { round: 0, seed: 3, reveal: null }
    expect(VOICE_LINES).toContain(spokenLine({ ...base, queue: [], scores: {} }, 'final'))
    expect(VOICE_LINES).toContain(spokenLine({ ...base, queue: [1], scores: { 1: 0 } }, 'final'))
  })

  it('falas curtas, sem repetir, sem nome de jogador nem frase escrita por alguém', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
    for (const line of VOICE_LINES) {
      expect(spokenLineProblems(line), line).toEqual([])
      for (const { name } of makePlayers(15)) expect(line).not.toContain(name)
      for (const fact of BOT_FACTS) expect(line).not.toContain(fact)
    }
  })

  it('vezes seguidas não repetem a fala', () => {
    const base = { seed: 1, reveal: null, queue: [1], scores: {} }
    for (let round = 1; round < 15; round += 1) {
      expect(spokenLine({ ...base, round }, 'vote')).not.toBe(spokenLine({ ...base, round: round + 1 }, 'vote'))
      for (const outcome of OUTCOMES) expect(revealLine(outcome, round)).not.toBe(revealLine(outcome, round + 1))
    }
  })
})
