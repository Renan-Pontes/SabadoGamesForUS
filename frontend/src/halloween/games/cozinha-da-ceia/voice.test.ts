import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { runSimulation } from '../../engine/testkit'
import { engine } from './engine'
import { meta } from './meta'
import { VOICE_LINES, finalLine, prepLine, tallyLine } from './voice'

describe('Ceia da Virada: falas gravadas', () => {
  it('toda fala passa nas regras da voz e não se repete', () => {
    for (const line of [...VOICE_LINES, ...meta.howTo]) expect(spokenLineProblems(line), line).toEqual([])
    expect(spokenLineProblems(`${meta.name}. ${meta.pitch}`, { maxWords: 26, maxChars: 140 })).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
  })

  it('tudo que a TV pede numa partida está na lista', () => {
    const spoken = new Set<string>()
    for (const players of [2, 4, 9]) {
      for (let seed = 1; seed <= 3; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, options: { minutes: 2, rounds: 3, chaos: true }, stepMs: 3000 })
        for (const state of history) {
          if (state.over) spoken.add(finalLine(state))
          else if (state.phase === 'prep') spoken.add(prepLine(state))
          else if (state.phase === 'tally') spoken.add(tallyLine(state))
        }
      }
    }
    expect(spoken.size).toBeGreaterThan(5)
    for (const line of spoken) expect(VOICE_LINES).toContain(line)
  })
})
