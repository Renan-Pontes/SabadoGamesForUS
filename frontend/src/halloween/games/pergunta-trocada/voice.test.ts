import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { PAIRS } from './content'
import { engine, type Phase, type PtResult } from './engine'
import { HOST_LINES, VOICE_LINES, resultLine, spokenLine } from './voice'

const RESULTS: Pick<PtResult, 'impostor' | 'caught' | 'accused' | 'top'>[] = [
  { impostor: 3, caught: true, accused: 3, top: [3] },
  { impostor: 3, caught: false, accused: 1, top: [1] },
  { impostor: 3, caught: false, accused: null, top: [1, 3] },
  { impostor: 3, caught: false, accused: null, top: [] },
  { impostor: null, caught: false, accused: 2, top: [2] },
]

describe('falas gravadas da Pergunta Trocada', () => {
  it('toda fala que a TV pede numa partida está em VOICE_LINES', () => {
    const asked = new Set<string>()
    const phases = new Set<Phase>()
    for (const players of [3, 5, 8, 15]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, options: { rounds: 7, chaos: true } })
        for (const state of history) {
          const phase = state.over ? 'final' : state.phase
          phases.add(phase)
          const line = spokenLine(state, phase)
          if (line) asked.add(line)
        }
      }
    }
    expect([...phases].sort()).toEqual(['answers', 'final', 'question', 'result', 'scores', 'talk', 'vote'])
    for (const line of asked) expect(VOICE_LINES).toContain(line)
    expect(asked.size).toBeGreaterThan(45)
  }, 60_000)

  it('todo desfecho, em qualquer rodada, tem fala gravada', () => {
    for (const result of RESULTS) for (let round = 1; round <= 7; round += 1) expect(HOST_LINES).toContain(resultLine(result as PtResult, round))
  })

  it('a pergunta de verdade é lida inteira: as duas de cada par estão na lista', () => {
    for (const pair of PAIRS) {
      for (const question of [pair.a, pair.b]) {
        expect(VOICE_LINES).toContain(question)
        expect(spokenLine({ round: 1, totalRounds: 5, realQuestion: question, result: null, scores: {} }, 'talk')).toBe(question)
      }
    }
  })

  it('falas curtas, sem repetir e sem nome de jogador', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(HOST_LINES.length).toBeLessThanOrEqual(40)
    for (const line of HOST_LINES) {
      expect(spokenLineProblems(line), line).toEqual([])
      for (const { name } of makePlayers(15)) expect(line).not.toContain(name)
    }
    for (const line of VOICE_LINES) expect(spokenLineProblems(line, { maxWords: 22 }), line).toEqual([])
  })

  it('a mesma situação em rodadas seguidas não repete a fala', () => {
    const base = { totalRounds: 7, realQuestion: null, result: null, scores: {} }
    for (const phase of ['question', 'vote'] as const) {
      for (let round = 1; round < 7; round += 1) expect(spokenLine({ ...base, round }, phase)).not.toBe(spokenLine({ ...base, round: round + 1 }, phase))
    }
  })
})
