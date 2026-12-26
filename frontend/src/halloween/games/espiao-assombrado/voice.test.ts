import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { PLACES } from './content'
import { engine, type Phase } from './engine'
import type { Outcome } from './rules'
import { LAST_MINUTE_LINE, VOICE_LINES, resultLine, spokenLine } from './voice'

const OUTCOMES: Outcome[] = ['caught', 'escaped', 'guess-right', 'guess-wrong', 'innocent', 'tie', 'everyone', 'nobody-convicted', 'nobody-free']

describe('falas gravadas do Espião da Virada', () => {
  it('toda fala que a TV pede numa partida está em VOICE_LINES', () => {
    const asked = new Set<string>()
    const phases = new Set<Phase>()
    for (const players of [3, 5, 8, 12, 15]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, options: { rounds: 7, talkMinutes: 5, chaos: true } })
        for (const state of history) {
          const phase = state.over ? 'final' : state.phase
          phases.add(phase)
          const line = spokenLine(state, phase)
          if (line) asked.add(line)
        }
      }
    }
    expect([...phases].sort()).toEqual(['accuse', 'final', 'final_vote', 'last_chance', 'result', 'reveal', 'scores', 'talk'])
    for (const line of asked) expect(VOICE_LINES).toContain(line)
    expect(asked.size).toBeGreaterThan(20)
  }, 60_000)

  it('todo desfecho, em qualquer rodada, tem fala gravada; o último minuto também', () => {
    for (const outcome of OUTCOMES) for (let round = 1; round <= 7; round += 1) expect(VOICE_LINES).toContain(resultLine(outcome, round))
    expect(VOICE_LINES).toContain(LAST_MINUTE_LINE)
  })

  it('falas curtas, sem repetir, sem nome de jogador nem de lugar', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(45)
    const names = [...makePlayers(15).map((player) => player.name), ...PLACES.map((place) => place.name)]
    for (const line of VOICE_LINES) {
      expect(spokenLineProblems(line), line).toEqual([])
      for (const name of names) expect(line, line).not.toMatch(new RegExp(`(?<!\\p{L})${name.replace(/[^\p{L}\p{N} ]/gu, '.')}(?!\\p{L})`, 'u'))
    }
  })

  it('a mesma situação em rodadas seguidas não repete a fala', () => {
    const base = { seg: 0, spyCount: 1, result: null, scores: {} }
    for (const phase of ['reveal', 'talk', 'accuse', 'final_vote', 'last_chance'] as const) {
      for (let round = 1; round < 7; round += 1) {
        expect(spokenLine({ ...base, round }, phase), phase).not.toBe(spokenLine({ ...base, round: round + 1 }, phase))
      }
    }
  })
})
