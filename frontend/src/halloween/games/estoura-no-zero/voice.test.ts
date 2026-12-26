import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { runSimulation } from '../../engine/testkit'
import { ROUNDS, type RoundKind } from './content'
import { engine } from './engine'
import { meta } from './meta'
import { VOICE_LINES, finalSpoken, introSpoken, resultSpoken } from './voice'

describe('Estoura no Zero: falas gravadas', () => {
  it('toda fala é boa de ouvir e não se repete', () => {
    for (const line of [...VOICE_LINES, ...meta.howTo, `${meta.name}. ${meta.pitch}`]) {
      expect(spokenLineProblems(line, { maxChars: 140, maxWords: 24 }), line).toEqual([])
    }
    for (const line of VOICE_LINES) expect(spokenLineProblems(line), line).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
  })

  it('tudo que a TV pede está na lista', () => {
    for (const kind of Object.keys(ROUNDS) as RoundKind[]) expect(VOICE_LINES).toContain(introSpoken(kind))
    for (const players of [2, 8, 15]) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, stepMs: 500, actProbability: seed % 4 ? 1 : 0.1 })
        for (const state of history) {
          if (state.over) expect(VOICE_LINES).toContain(finalSpoken(state))
          else if (state.phase === 'reveal') expect(VOICE_LINES).toContain(resultSpoken(state))
          else if (state.phase === 'intro') expect(VOICE_LINES).toContain(introSpoken(state.kind))
        }
      }
    }
  })
})
