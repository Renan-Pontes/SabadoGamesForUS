import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { engine } from './engine'
import Phone from './Phone'
import Tv from './Tv'

describe('telas do Nem a Pau! em todas as fases', () => {
  it.each([2, 8, 15])('desenha TV e celulares com %i jogadores', (players) => {
    const result = renderAllPhases({ engine, Tv, Phone }, { players, seed: players, options: { rounds: 8 } })
    expect(result.phases).toEqual(expect.arrayContaining(['turn', 'call', 'swing', 'final']))
    expect(result.renders).toBeGreaterThan(0)
  }, 60_000)
})
