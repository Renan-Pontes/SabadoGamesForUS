import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { CATEGORIES } from './content'
import { engine, type RaPhase, type RaReveal } from './engine'
import { VOICE_LINES, revealLine, spokenLine } from './voice'

type Verdict = Pick<RaReveal, 'chaos' | 'caught' | 'accused' | 'tally'>
const TALLY: RaReveal['tally'] = [{ id: 1, count: 2, voters: [2, 3] }]
const VERDICTS: Verdict[] = [
  { chaos: 'everyone', caught: false, accused: 1, tally: TALLY },
  { chaos: 'nobody', caught: false, accused: 1, tally: TALLY },
  { chaos: null, caught: true, accused: 1, tally: TALLY },
  { chaos: null, caught: false, accused: 1, tally: TALLY },
  { chaos: null, caught: false, accused: null, tally: TALLY },
  { chaos: null, caught: false, accused: null, tally: [] },
]

describe('falas gravadas do Retrato da Virada', () => {
  it('toda fala que a TV pede numa partida está em VOICE_LINES', () => {
    const asked = new Set<string>()
    const phases = new Set<RaPhase>()
    for (const players of [3, 5, 8]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, options: { rounds: 5, chaos: true } })
        for (const state of history) {
          const phase = state.over ? 'final' : state.phase
          phases.add(phase)
          const line = spokenLine(state, phase)
          if (line) asked.add(line)
        }
      }
    }
    expect([...phases].sort()).toEqual(['draw1', 'draw2', 'final', 'gallery', 'guess', 'peek', 'result', 'reveal', 'scores', 'show', 'vote'])
    for (const line of asked) expect(VOICE_LINES).toContain(line)
    expect(asked.size).toBeGreaterThan(25)
  }, 60_000)

  it('todo veredito, resultado e categoria tem fala gravada em qualquer rodada', () => {
    for (let round = 1; round <= 5; round += 1) {
      for (const verdict of VERDICTS) expect(VOICE_LINES).toContain(revealLine(verdict, round))
      const base = { round, categoryId: 0, scores: {}, reveal: { caught: true } as RaReveal }
      const outcome = { word: 'Capivara', guess: 'gato', guessRight: false, gains: {}, hits: [], escaped: [] }
      for (const change of [{}, { guessRight: true }, { guess: null }]) expect(VOICE_LINES).toContain(spokenLine({ ...base, outcome: { ...outcome, ...change } }, 'result'))
      expect(VOICE_LINES).toContain(spokenLine({ ...base, reveal: { caught: false } as RaReveal, outcome: { ...outcome, guess: null } }, 'result'))
      expect(spokenLine({ ...base, outcome: { ...outcome, word: null, guess: null } }, 'result')).toBe('')
    }
    CATEGORIES.forEach((category, categoryId) => {
      const line = spokenLine({ round: 1, categoryId, scores: {}, reveal: null, outcome: null }, 'show')
      expect(VOICE_LINES).toContain(line)
      expect(line).toContain(category.name)
    })
  })

  it('falas curtas, sem repetir, sem nome de jogador', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    // Até 40 de apresentador, mais uma por categoria.
    expect(VOICE_LINES.length - CATEGORIES.length).toBeLessThanOrEqual(40)
    for (const line of VOICE_LINES) {
      expect(spokenLineProblems(line), line).toEqual([])
      for (const { name } of makePlayers(15)) expect(line).not.toContain(name)
    }
  })
})
