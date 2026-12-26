import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { engine } from './engine'
import Phone from './Phone'
import Tv from './Tv'

const PHASES = ['write', 'intro', 'vote', 'result', 'crown', 'scores', 'final']

describe.each(['own', 'same'])('telas da Fábrica de Memes em todas as fases (modo %s)', (mode) => {
  // Com 15 são centenas de telas: folga para a máquina ocupada.
  it.each([3, 8, 15])('desenha TV e celulares com %i jogadores', { timeout: 90_000 }, (players) => {
    const result = renderAllPhases({ engine, Tv, Phone }, { players, seed: players, options: { mode, rounds: 2 } })
    expect(result.phases).toEqual(expect.arrayContaining(PHASES))
    expect(result.renders).toBeGreaterThan(0)
  })
})
