import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { engine } from './engine'
import Phone from './Phone'
import Tv from './Tv'

describe('telas do Foi Sem Querer em todas as fases', () => {
  it.each([3, 8, 15])('votação com %i jogadores', (players) => {
    const { phases } = renderAllPhases({ engine, Tv, Phone }, { players, seed: players, options: { end: 'r5' } })
    expect(phases).toEqual(expect.arrayContaining(['opening', 'play', 'reveal', 'vote', 'result', 'scores', 'final']))
  }, 60_000)

  it('leitor, com as expansões ligadas', () => {
    const { phases } = renderAllPhases({ engine, Tv, Phone }, { players: 6, seed: 2, options: { mode: 'reader', end: 'r5', packStandup: true, packPesado: true } })
    expect(phases).toEqual(expect.arrayContaining(['read', 'pick', 'result', 'final']))
  }, 60_000)

  it('gente que não responde, leitor offline e host pulando', () => {
    for (const mode of ['vote', 'reader']) {
      const { phases } = renderAllPhases({ engine, Tv, Phone }, { players: 7, seed: 5, actProbability: 0.15, skipProbability: 0.2, offlineIds: [2], options: { mode, end: 'r5' } })
      expect(phases).toContain('final')
    }
  }, 60_000)
})
