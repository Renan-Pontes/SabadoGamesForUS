import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { runSimulation } from '../../engine/testkit'
import { THEMES } from './content'
import { engine, winners } from './engine'
import { meta } from './meta'
import { VOICE_LINES, finalSpoken, outSpoken, themeSpoken } from './voice'

describe('Rojão-Bomba: falas gravadas', () => {
  it('toda fala passa nas regras da voz e não se repete', () => {
    for (const line of [...VOICE_LINES, ...meta.howTo, `${meta.name}. ${meta.pitch}`]) expect(spokenLineProblems(line, { maxWords: 22 }), line).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    // Fora os temas, que a TV precisa ler, são poucas falas.
    expect(VOICE_LINES.length - THEMES.length).toBeLessThanOrEqual(40)
  })

  it('tudo que a TV pede numa partida está na lista', () => {
    for (const players of [2, 8, 15]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, actProbability: 0.4, options: { lives: 1, fuse: 10 } })
        for (const state of history) {
          if (state.over) expect(VOICE_LINES).toContain(finalSpoken(winners(state).length, state.round))
          else if (state.phase === 'theme') expect(VOICE_LINES).toContain(themeSpoken(state.theme.id))
          else if (state.phase === 'boom' && state.boom?.eliminated) expect(VOICE_LINES).toContain(outSpoken(state.round))
        }
      }
    }
    for (const count of [0, 1, 2, 15]) expect(VOICE_LINES).toContain(finalSpoken(count, 3))
  })
})
